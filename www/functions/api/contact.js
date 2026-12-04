function unavailable(method) {
  const data = method === 'GET' ? { available: false } : { ok: false,
    message: 'Formularz nie jest jeszcze dostępny. Spróbuj ponownie później.' };
  return Response.json(data, { status: method === 'GET' ? 200 : method === 'OPTIONS' ? 405 : 503,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      ...(method === 'OPTIONS' ? { Allow: 'GET, POST' } : {}) } });
}

async function proxy({ request, env }) {
  // Forward the original URL, Origin and CF-Connecting-IP without trusting client overrides.
  // Mail credentials, recipient and abuse controls live only in the private Worker.
  if (typeof env.CONTACT_SERVICE?.fetch !== 'function') return unavailable(request.method);
  try { return await env.CONTACT_SERVICE.fetch(request); }
  catch { return unavailable(request.method); }
}

export const onRequestGet = proxy;
export const onRequestPost = proxy;
export const onRequestOptions = proxy;
