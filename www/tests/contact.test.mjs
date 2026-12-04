import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { handleContact, onRequestGet } from '../contact-worker/handlers.js';

import * as pages from '../functions/api/contact.js';
import worker from '../contact-worker/index.js';

const migration = await readFile(new URL('../migrations/0001_contact_rate_limits.sql', import.meta.url), 'utf8');
function fixture() {
  const db = new DatabaseSync(':memory:'); db.exec(migration);
  const binding = { prepare(sql) { return { bind(...args) { return {
    async run() { return db.prepare(sql).run(...args); },
    async first() { return db.prepare(sql).get(...args) || null; },
  }; } }; } };
  const env = { SITE_URL: 'https://school.test', CONTACT_PRIVACY_URL: '/prywatnosc.html',
    TURNSTILE_SITE_KEY: 'test-sitekey', TURNSTILE_SECRET_KEY: 'test-secret-not-a-real-key',
    CONTACT_FROM: 'kontakt@school.test',
    CONTACT_TO: 'inbox@example.test', CONTACT_DB: binding };
  const data = { email: 'anna@example.test', subject: 'Pytanie',
    message: 'Chcę zapytać o nową piosenkę na szkolny występ.', website: '', token: 'test-token' };
  const calls = [];
  let verify = { success: true, hostname: 'school.test', action: 'contact' };
  const mails = [];
  let mailResult = () => ({ messageId: 'mail-test-1' });
  env.EMAIL = { async send(message) { mails.push(message); return mailResult(); } };
  const fetchImpl = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    return Response.json(verify);
  };
  function request(body = data, headers = {}) {
    return new Request('https://school.test/api/contact', { method: 'POST',
      headers: { Origin: 'https://school.test', 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.5', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body) });
  }
  const send = (body, headers) => handleContact({ request: request(body, headers), env }, { fetchImpl, now: () => 1_800_000_000_000 });
  return { db, env, data, calls, mails, request, send, fetchImpl, setVerify(value) { verify = value; }, setMailResult(value) { mailResult = value; } };
}

test('configuration endpoint returns only the public key and privacy URL', async () => {
  const f = fixture();
  const value = await onRequestGet({ env: f.env, request: new Request('https://school.test/api/contact') }).json();
  assert.deepEqual(value, { available: true, siteKey: 'test-sitekey', privacyUrl: 'https://school.test/prywatnosc.html' });
  assert(!JSON.stringify(value).includes(f.env.CONTACT_TO)); f.db.close();
});

test('missing configuration disables the form and refuses delivery', async () => {
  const f = fixture(); delete f.env.EMAIL;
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
  for (const patch of [{ email: '' }, { email: 'sender@example.test\r\nBcc: other@example.test' },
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
  assert.equal(f.mails.length, 0); f.db.close();
});

test('verified submission sends only to configured recipient and uses replyTo', async () => {
  const f = fixture(); const result = await f.send();
  assert.equal(result.status, 200); assert.deepEqual(await result.json(), { ok: true });
  assert.equal(f.calls.length, 1);
  assert.equal(f.mails.length, 1);
  assert.equal(f.mails[0].to, 'inbox@example.test');
  assert.equal(f.mails[0].replyTo, 'anna@example.test');
  assert.equal(f.mails[0].from, f.env.CONTACT_FROM);
  assert(!f.mails[0].html); // Input stays plain text.
  assert.equal(f.mails[0].text, `Adres do odpowiedzi: ${f.data.email}\nTemat: ${f.data.subject}\n\n${f.data.message}`);
  const rows = f.db.prepare('SELECT * FROM contact_rate_limits').all();
  assert.equal(rows.length, 1); assert.equal(rows[0].bucket.length, 64);
  assert(!JSON.stringify(rows).includes('192.0.2.5')); assert(!JSON.stringify(rows).includes('anna')); f.db.close();
});

test('legacy name and arbitrary extra fields are never forwarded to email', async () => {
  const f = fixture();
  try {
    const result = await f.send({ ...f.data, name: 'Unused personal name', unexpected: 'unnecessary personal data' });
    assert.equal(result.status, 200);
    assert(!JSON.stringify(f.mails).includes('Unused personal name'));
    assert(!JSON.stringify(f.mails).includes('unnecessary personal data'));
  } finally { f.db.close(); }
});

test('atomic SQL limiter permits three requests and blocks the fourth', async () => {
  const f = fixture();
  const results = await Promise.all([f.send(), f.send(), f.send(), f.send()]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 200, 200, 429]);
  assert.equal(f.mails.length, 3);
  assert.equal(f.db.prepare('SELECT hits FROM contact_rate_limits').get().hits, 3); f.db.close();
});

test('database and email-provider failures never report success', async () => {
  const f = fixture(); f.setMailResult(() => { throw new Error('provider error'); });
  const response = await f.send(); assert.equal(response.status, 502); assert.equal((await response.json()).ok, false);
  f.env.CONTACT_DB = { prepare() { throw new Error('unavailable'); } };
  assert.equal((await f.send()).status, 503); f.db.close();
});


test('email acceptance requires a nonempty messageId', async () => {
  for (const result of [undefined, {}, { messageId: '' }, { messageId: '   ' }, { id: 'legacy-id' }]) {
    const f = fixture();
    try {
      f.setMailResult(() => result);
      const response = await f.send();
      assert.equal(response.status, 502);
      assert.equal((await response.json()).ok, false);
    } finally { f.db.close(); }
  }
});

test('stalled email binding times out without success or an automatic retry', async () => {
  const f = fixture();
  try {
    f.setMailResult(() => new Promise(() => {}));
    const response = await handleContact({ request: f.request(), env: f.env },
      { fetchImpl: f.fetchImpl, mailTimeoutMs: 5 });
    assert.equal(response.status, 502);
    assert.equal((await response.json()).ok, false);
    assert.equal(f.mails.length, 1);
  } finally { f.db.close(); }
});

test('Pages stays unavailable without a service binding even with local email credentials', async () => {
  const f = fixture();
  try {
    assert.deepEqual(await (await pages.onRequestGet({ env: f.env, request: new Request('https://school.test/api/contact') })).json(), { available: false });
    assert.equal((await pages.onRequestPost({ env: f.env, request: f.request() })).status, 503);
    const options = await pages.onRequestOptions({ env: f.env, request: new Request('https://school.test/api/contact', { method: 'OPTIONS' }) });
    assert.equal(options.status, 405);
    assert.equal(options.headers.get('Allow'), 'GET, POST');
    assert.equal(f.mails.length, 0);
  } finally { f.db.close(); }
});

test('Pages forwards GET, POST and OPTIONS to the service with the original request', async () => {
  for (const method of ['GET', 'POST', 'OPTIONS']) {
    const f = fixture();
    try {
      const request = method === 'POST' ? f.request() : new Request('https://school.test/api/contact', { method });
      const expected = new Response('private response', { status: 202 });
      let forwarded;
      const env = { CONTACT_SERVICE: { async fetch(value) { forwarded = value; return expected; } } };
      const actual = await pages[`onRequest${method[0]}${method.slice(1).toLowerCase()}`]({ env, request });
      assert.equal(actual, expected);
      assert.equal(forwarded, request);
      assert.equal(forwarded.url, request.url);
      assert.equal(forwarded.headers.get('Origin'), request.headers.get('Origin'));
      assert.equal(forwarded.headers.get('CF-Connecting-IP'), request.headers.get('CF-Connecting-IP'));
      if (method === 'POST') assert.deepEqual(await forwarded.json(), f.data);
    } finally { f.db.close(); }
  }
});

test('Pages service errors do not enable the form or claim successful delivery', async () => {
  const env = { CONTACT_SERVICE: { async fetch() { throw new Error('binding unavailable'); } } };
  const get = await pages.onRequestGet({ env, request: new Request('https://school.test/api/contact') });
  assert.deepEqual(await get.json(), { available: false });
  const post = await pages.onRequestPost({ env, request: new Request('https://school.test/api/contact', { method: 'POST' }) });
  assert.equal(post.status, 503);
  assert.equal((await post.json()).ok, false);
});

test('private Worker dispatches routes and rejects alternate hosts, paths and methods', async () => {
  const f = fixture();
  try {
    assert.equal((await worker.fetch(new Request('https://school.test/other'), f.env)).status, 404);
    assert.equal((await worker.fetch(new Request('https://school.test/api/contact', { method: 'DELETE' }), f.env)).status, 405);
    assert.deepEqual(await (await worker.fetch(new Request('https://preview.test/api/contact'), f.env)).json(), { available: false });
    const publicResponse = await pages.onRequestGet({ request: new Request('https://school.test/api/contact'),
      env: { CONTACT_SERVICE: { fetch: request => worker.fetch(request, f.env) } } });
    assert.equal((await publicResponse.json()).available, true);
    assert.equal((await worker.fetch(new Request('https://preview.test/api/contact', {
      method: 'POST', headers: { Origin: 'https://school.test', 'Content-Type': 'application/json' }, body: JSON.stringify(f.data),
    }), f.env)).status, 503);
    assert.equal(f.mails.length, 0);
  } finally { f.db.close(); }
});

test('site credentials and unsafe sender configuration cannot activate the Worker', async () => {
  const f = fixture();
  try {
    for (const patch of [{ SITE_URL: 'https://user:pass@school.test' }, { SITE_URL: 'https://school.test/path' },
      { CONTACT_FROM: 'kontakt@school.test\r\nBcc: other@example.test' }]) {
      const env = { ...f.env, ...patch };
      assert.deepEqual(await onRequestGet({ env, request: f.request() }).json(), { available: false });
    }
  } finally { f.db.close(); }
});
