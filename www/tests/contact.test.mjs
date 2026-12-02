import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { handleContact, onRequestGet } from '../functions/api/contact.js';

const migration = await readFile(new URL('../migrations/0001_contact_rate_limits.sql', import.meta.url), 'utf8');
function fixture() {
  const db = new DatabaseSync(':memory:'); db.exec(migration);
  const binding = { prepare(sql) { return { bind(...args) { return {
    async run() { return db.prepare(sql).run(...args); },
    async first() { return db.prepare(sql).get(...args) || null; },
  }; } }; } };
  const env = { SITE_URL: 'https://school.test', CONTACT_PRIVACY_URL: '/prywatnosc.html',
    TURNSTILE_SITE_KEY: 'test-sitekey', TURNSTILE_SECRET_KEY: 'test-secret-not-a-real-key',
    RESEND_API_KEY: 'test-api-key', CONTACT_FROM: 'Szkolne Hiciory <kontakt@school.test>',
    CONTACT_TO: 'inbox@example.test', CONTACT_DB: binding };
  const data = { name: 'Anna', email: 'anna@example.test', subject: 'Pytanie',
    message: 'Chcę zapytać o nową piosenkę na szkolny występ.', website: '', token: 'test-token' };
  const calls = [];
  let verify = { success: true, hostname: 'school.test', action: 'contact' };
  let mailStatus = 200;
  const fetchImpl = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return url.includes('siteverify')
      ? Response.json(verify)
      : Response.json(mailStatus === 200 ? { id: 'mail-test-1' } : { message: 'provider error' }, { status: mailStatus });
  };
  function request(body = data, headers = {}) {
    return new Request('https://school.test/api/contact', { method: 'POST',
      headers: { Origin: 'https://school.test', 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.5', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body) });
  }
  const send = (body, headers) => handleContact({ request: request(body, headers), env }, { fetchImpl, now: () => 1_800_000_000_000 });
  return { db, env, data, calls, request, send, setVerify(value) { verify = value; }, setMailStatus(value) { mailStatus = value; } };
}

test('configuration endpoint returns only the public key and privacy URL', async () => {
  const f = fixture();
  const value = await onRequestGet({ env: f.env, request: new Request('https://school.test/api/contact') }).json();
  assert.deepEqual(value, { available: true, siteKey: 'test-sitekey', privacyUrl: 'https://school.test/prywatnosc.html' });
  assert(!JSON.stringify(value).includes(f.env.CONTACT_TO)); f.db.close();
});

test('missing configuration disables the form and refuses delivery', async () => {
  const f = fixture(); delete f.env.RESEND_API_KEY;
  assert.deepEqual(await onRequestGet({ env: f.env, request: f.request() }).json(), { available: false });
  assert.equal((await f.send()).status, 503); assert.equal(f.calls.length, 0); f.db.close();
});

test('cross-origin submissions fail before any provider call', async () => {
  const f = fixture(); assert.equal((await f.send(undefined, { Origin: 'https://attacker.test' })).status, 403);
  assert.equal(f.calls.length, 0); f.db.close();
});

test('no external privacy URL can enable this same-origin form', async () => {
  const f = fixture(); f.env.CONTACT_PRIVACY_URL = 'https://elsewhere.test/policy';
  assert.equal((await f.send()).status, 503); f.db.close();
});

test('honeypot is discarded without sending mail or spending verification calls', async () => {
  const f = fixture(); const response = await f.send({ ...f.data, website: 'bot.example' });
  assert.equal(response.status, 200); assert.equal(f.calls.length, 0); f.db.close();
});

test('oversized streams, malformed JSON and wrong content type are rejected', async () => {
  const f = fixture();
  assert.equal((await f.send('x'.repeat(17000))).status, 413);
  assert.equal((await f.send('{bad')).status, 400);
  assert.equal((await f.send(undefined, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal(f.calls.length, 0); f.db.close();
});

test('invalid fields and header injection attempts cannot reach email delivery', async () => {
  const f = fixture();
  for (const patch of [{ name: 'A' }, { email: 'sender@example.test\r\nBcc: other@example.test' },
    { subject: 'Injected\nsubject' }, { message: 'short' }, { token: '' }]) {
    assert.equal((await f.send({ ...f.data, ...patch })).status, 400);
  }
  assert.equal(f.calls.length, 0); f.db.close();
});

test('forged, wrong-host and wrong-action Turnstile results never send email', async () => {
  const f = fixture();
  for (const result of [{ success: false }, { success: true, hostname: 'elsewhere.test', action: 'contact' },
    { success: true, hostname: 'school.test', action: 'login' }]) {
    f.setVerify(result); assert.equal((await f.send()).status, 403);
  }
  assert.equal(f.calls.filter(c => c.url.includes('resend')).length, 0); f.db.close();
});

test('verified submission sends only to configured recipient and uses reply_to', async () => {
  const f = fixture(); const result = await f.send();
  assert.equal(result.status, 200); assert.deepEqual(await result.json(), { ok: true });
  assert.equal(f.calls.length, 2);
  assert.deepEqual(f.calls[1].body.to, ['inbox@example.test']);
  assert.equal(f.calls[1].body.reply_to, 'anna@example.test');
  assert.equal(f.calls[1].body.from, f.env.CONTACT_FROM);
  assert(!f.calls[1].body.html); // Input stays plain text.
  const rows = f.db.prepare('SELECT * FROM contact_rate_limits').all();
  assert.equal(rows.length, 1); assert.equal(rows[0].bucket.length, 64);
  assert(!JSON.stringify(rows).includes('192.0.2.5')); assert(!JSON.stringify(rows).includes('anna')); f.db.close();
});

test('atomic SQL limiter permits three requests and blocks the fourth', async () => {
  const f = fixture();
  const results = await Promise.all([f.send(), f.send(), f.send(), f.send()]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 200, 200, 429]);
  assert.equal(f.calls.filter(c => c.url.includes('resend')).length, 3);
  assert.equal(f.db.prepare('SELECT hits FROM contact_rate_limits').get().hits, 3); f.db.close();
});

test('database and email-provider failures never report success', async () => {
  const f = fixture(); f.setMailStatus(500);
  const response = await f.send(); assert.equal(response.status, 502); assert.equal((await response.json()).ok, false);
  f.env.CONTACT_DB = { prepare() { throw new Error('unavailable'); } };
  assert.equal((await f.send()).status, 503); f.db.close();
});
