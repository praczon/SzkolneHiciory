import { onRequestGet, onRequestPost, onRequestOptions } from './handlers.js';

// Deploy without routes or workers.dev; only the Pages service binding calls this.
export default {
  fetch(request, env) {
    const context = { request, env };
    if (new URL(request.url).pathname !== '/api/contact') return new Response(null, { status: 404 });
    if (request.method === 'GET') return onRequestGet(context);
    if (request.method === 'POST') return onRequestPost(context);
    return onRequestOptions(context);
  },
};
