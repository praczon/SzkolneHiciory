const MAX_BYTES = 16_384;
const WINDOW_SECONDS = 600;
const MAX_ATTEMPTS = 3;
const subjects = new Set(['Pomysł na piosenkę', 'Współpraca', 'Pytanie']);
const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/u;

function json(status, data, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });
}

function configuration(env, request) {
  try {
    const site = new URL(env.SITE_URL);
    const privacy = new URL(env.CONTACT_PRIVACY_URL, site);
    if (site.protocol !== 'https:' || site.origin !== new URL(request.url).origin ||
        site.pathname !== '/' || site.search || site.hash || site.username || site.password ||
        !env.CONTACT_PRIVACY_URL || privacy.origin !== site.origin || privacy.protocol !== 'https:' || privacy.username || privacy.password ||
        !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY || typeof env.EMAIL?.send !== 'function' ||
        !emailPattern.test(env.CONTACT_FROM || '') ||
        !emailPattern.test(env.CONTACT_TO || '') || !env.CONTACT_DB?.prepare) return null;
    return { site, privacy };
  } catch { return null; }
}

export function onRequestGet({ env, request }) {
  const config = configuration(env, request);
  return json(200, config
    ? { available: true, siteKey: env.TURNSTILE_SITE_KEY, privacyUrl: config.privacy.href }
    : { available: false });
}

async function readJson(request) {
  if (!request.body) throw { status: 400 };
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > MAX_BYTES) { await reader.cancel(); throw { status: 413 }; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
  catch { throw { status: 400 }; }
}

async function consumeAttempt(env, ip, now) {
  // Never store the raw IP, message or sender address in the limiter database.
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.TURNSTILE_SECRET_KEY),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const window = Math.floor(now / WINDOW_SECONDS);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(`contact-rate:${window}:${ip}`));
  const bucket = [...new Uint8Array(signature)].map(n => n.toString(16).padStart(2, '0')).join('');
  await env.CONTACT_DB.prepare('DELETE FROM contact_rate_limits WHERE expires_at < ?').bind(now).run();
  // This conditional upsert is atomic, including concurrent requests.
  const result = await env.CONTACT_DB.prepare(`
    INSERT INTO contact_rate_limits (bucket, hits, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET hits = contact_rate_limits.hits + 1
    WHERE contact_rate_limits.hits < ? RETURNING hits
  `).bind(bucket, (window + 2) * WINDOW_SECONDS, MAX_ATTEMPTS).first();
  return Boolean(result);
}

async function withTimeout(send, milliseconds) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(send),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('mail-timeout')), milliseconds); }),
    ]);
  } finally { clearTimeout(timer); }
}

export async function handleContact(context, { fetchImpl = fetch, now = () => Date.now(), mailTimeoutMs = 8000 } = {}) {
  const { request, env } = context;
  const config = configuration(env, request);
  if (!config) return json(503, { ok: false, message: 'Formularz nie jest jeszcze dostępny. Spróbuj ponownie później.' });
  if (request.headers.get('Origin') !== config.site.origin || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    return json(403, { ok: false, message: 'Nie udało się potwierdzić źródła zgłoszenia.' });
  }
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return json(415, { ok: false, message: 'Nieprawidłowy format wiadomości.' });
  }
  let body;
  try { body = await readJson(request); }
  catch (error) { return json(error.status || 400, { ok: false, message: 'Wiadomość jest nieprawidłowa lub zbyt długa.' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json(400, { ok: false, message: 'Sprawdź dane formularza.' });
  // Silently discard a filled honeypot; do not make a provider request.
  if (typeof body.website === 'string' && body.website.trim()) return json(200, { ok: true });
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const token = typeof body.token === 'string' ? body.token : '';
  if (name.length < 2 || name.length > 80 || /[\r\n\x00]/.test(name) ||
      email.length > 254 || !emailPattern.test(email) ||
      !subjects.has(body.subject) || message.length < 20 || message.length > 5000 ||
      message.includes('\x00') || !token || token.length > 2048) {
    return json(400, { ok: false, message: 'Sprawdź imię, e-mail, temat i treść wiadomości (20–5000 znaków).' });
  }
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return json(503, { ok: false, message: 'Nie udało się sprawdzić zgłoszenia. Spróbuj później.' });
  try {
    if (!await consumeAttempt(env, ip, Math.floor(now() / 1000))) {
      return json(429, { ok: false, message: 'Zbyt wiele prób. Spróbuj ponownie za 10 minut.' }, { 'Retry-After': '600' });
    }
  } catch { return json(503, { ok: false, message: 'Formularz jest chwilowo niedostępny. Spróbuj później.' }); }
  try {
    const verification = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const result = await verification.json();
    if (!verification.ok || result.success !== true || result.hostname !== config.site.hostname || result.action !== 'contact') {
      return json(403, { ok: false, message: 'Potwierdź ponownie zabezpieczenie antyspamowe i spróbuj jeszcze raz.' });
    }
  } catch { return json(503, { ok: false, message: 'Nie udało się sprawdzić zabezpieczenia. Spróbuj później.' }); }
  try {
    // The binding accepts structured plain text and returns an acceptance ID.
    // It has no abort API: a timeout is uncertain delivery, never success or a retry.
    const result = await withTimeout(() => env.EMAIL.send({
      from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: email,
      subject: `[Szkolne Hiciory] ${body.subject}`,
      text: `Imię: ${name}\nAdres do odpowiedzi: ${email}\nTemat: ${body.subject}\n\n${message}`,
    }), mailTimeoutMs);
    if (typeof result?.messageId !== 'string' || !result.messageId.trim()) throw new Error('mail-unaccepted');
    return json(200, { ok: true });
  } catch { return json(502, { ok: false, message: 'Nie udało się przekazać wiadomości do wysyłki. Spróbuj później.' }); }
}

export function onRequestPost(context) { return handleContact(context); }
export function onRequestOptions() { return json(405, { ok: false }, { Allow: 'GET, POST' }); }
