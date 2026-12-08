import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { onRequestGet, onRequestPost } from '../functions/api/contact.js';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const redirectRules = await readFile(path.join(root, '_redirects'), 'utf8');
const redirects = new Map(redirectRules.trim().split('\n').filter(Boolean).map(rule => rule.split(' ')));
const port = Number(process.argv[2] || 8765);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid local preview port');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.pdf': 'application/pdf' };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    if (url.pathname === '/api/contact') {
      // Local preview never reads email credentials or sends real mail.
      const request = new Request(url, { method: req.method, headers: req.headers,
        ...(req.method === 'POST' ? { body: '{}', duplex: 'half' } : {}) });
      const response = await (req.method === 'POST' ? onRequestPost : onRequestGet)({ request, env: {} });
      res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(await response.text()); return;
    }
    const route = decodeURIComponent(url.pathname);
    const redirect = redirects.get(route);
    if (redirect) {
      const target = new URL(redirect, url);
      target.search = url.search;
      res.writeHead(301, { Location: target.pathname + target.search + target.hash }).end(); return;
    }
    const name = route === '/' ? '/index.html' : !path.extname(route) ? route + '.html' : route;
    const target = path.resolve(root, '.' + name);
    if (!target.startsWith(path.resolve(root) + path.sep)) { res.writeHead(403); res.end(); return; }
    const data = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data);
  } catch { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(await readFile(path.join(root, '404.html'))); }
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port} (contact sending disabled)`));
