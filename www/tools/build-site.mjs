import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const contentPages = ['kontakt.html', 'prywatnosc.html', 'piosenki/zostaw-nam-po-prostu-czas.html', 'piosenki/mikolaju-wskakuj-w-sanie.html', 'piosenki/dla-kogo-swieci-ta-gwiazda.html', 'piosenki/wspolny-stol.html'];
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wspolnyStolDraftAssets = new Set([
  'wspolny-stol-tekst.pdf',
  'wspolny-stol-480.jpg',
  'wspolny-stol-768.jpg',
  'wspolny-stol-1280.jpg',
  'wspolny-stol-wokal-dzieciecy-1280.jpg',
]);

export async function buildSite({ root = projectRoot, output = path.join(root, 'dist'), siteUrl = '' } = {}) {
  const resolvedRoot = path.resolve(root);
  const resolvedOutput = path.resolve(output);
  if (resolvedOutput !== path.join(resolvedRoot, 'dist')) throw new Error('Output must be the project-local dist directory');
  let base;
  if (siteUrl) {
    base = new URL(siteUrl);
    if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
      throw new Error('SITE_URL must be the real HTTPS site origin, without path, credentials or query');
    }
  }
  // The checked absolute target is exactly <source root>/dist, never the source.
  await rm(resolvedOutput, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  // Only runtime files are deployed: no design archives, docs, tests or secrets.
  const wspolnyStolActive = contentPages.includes('piosenki/wspolny-stol.html');
  for (const name of ['styles.css', 'app.js', 'song.js', 'contact.js', 'lyrics.js', '_headers', 'assets', '404.html']) {
    await cp(path.join(root, name), path.join(output, name), {
      recursive: true,
      filter: source => wspolnyStolActive || !wspolnyStolDraftAssets.has(path.basename(source)),
    });
  }
  let html = await readFile(path.join(root, 'index.html'), 'utf8');
  html = html.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${base ? 'index, follow' : 'noindex, follow'}">`);
  if (base) {
    const url = base.href;
    const image = new URL('assets/social-preview-20261209.png', base).href;
    const metadata = `<link rel="canonical" href="${escape(url)}">\n` +
      `<meta property="og:url" content="${escape(url)}">\n` +
      `<meta property="og:image" content="${escape(image)}">\n` +
      '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' +
      '<meta property="og:image:alt" content="Szkolne Hiciory — piosenki dla dzieci do szkoły i przedszkola">\n' +
      '<meta name="twitter:card" content="summary_large_image">\n' +
      `<meta name="twitter:image" content="${escape(image)}">\n`;
    html = html.replace('</head>', metadata + '</head>');
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_match, raw) => {
      const schema = JSON.parse(raw);
      schema.url = url;
      schema.logo = new URL('assets/logo.svg', base).href;
      return `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;
    });
    const urls = [url, ...contentPages.map(name => new URL(name.replace(/\.html$/, ''), base).href)];
    await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(address => `<url><loc>${escape(address)}</loc></url>`).join('')}</urlset>\n`);
  }
  await writeFile(path.join(output, 'index.html'), html);
  await writeFile(path.join(output, 'robots.txt'), `User-agent: *\nAllow: /\n${base ? `Sitemap: ${new URL('sitemap.xml', base).href}\n` : '# Preview: indexing is disabled by the HTML robots meta tag.\n'}`);
  await writeFile(path.join(output, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/contact'], exclude: [] }, null, 2));
  const lyricRedirects = contentPages.filter(name => name.startsWith('piosenki/')).flatMap(name => {
    const song = name.replace(/\.html$/, '');
    const lyrics = song.replace('piosenki/', 'teksty/');
    return [`/${lyrics} /${song}#tekst 301`, `/${lyrics}.html /${song}#tekst 301`];
  });
  await writeFile(path.join(output, '_redirects'), lyricRedirects.join('\n') + '\n');

  for (const name of contentPages) {
    let page = await readFile(path.join(root, name), 'utf8');
    page = page.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${base ? 'index, follow' : 'noindex, follow'}">`);
    if (base) {
      const url = escape(new URL(name.replace(/\.html$/, ''), base).href);
      page = page.replace('</head>', `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n</head>`);
    }
    await mkdir(path.dirname(path.join(output, name)), { recursive: true });
    await writeFile(path.join(output, name), page);
  }
  return { output, production: Boolean(base) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let siteUrl = '';
  if (process.argv.includes('--production')) {
    const config = JSON.parse(await readFile(path.join(projectRoot, 'site.config.json'), 'utf8'));
    siteUrl = process.env.SITE_URL || config.siteUrl;
    if (!siteUrl) throw new Error('Production requires the real HTTPS site URL');
  }
  const result = await buildSite({ siteUrl });
  console.log(`Built ${result.production ? 'production' : 'noindex preview'} into ${result.output}`);
}
