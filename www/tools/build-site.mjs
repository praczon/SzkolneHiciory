import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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
  for (const name of ['styles.css', 'app.js', 'contact.js', '_headers', 'assets']) {
    await cp(path.join(root, name), path.join(output, name), { recursive: true });
  }
  let html = await readFile(path.join(root, 'index.html'), 'utf8');
  html = html.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${base ? 'index, follow' : 'noindex, follow'}">`);
  if (base) {
    const url = base.href;
    const image = new URL('assets/social-preview.png', base).href;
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
    await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(url)}</loc></url><url><loc>${escape(new URL('prywatnosc', base).href)}</loc></url></urlset>\n`);
  }
  await writeFile(path.join(output, 'index.html'), html);
  await writeFile(path.join(output, 'robots.txt'), `User-agent: *\nAllow: /\n${base ? `Sitemap: ${new URL('sitemap.xml', base).href}\n` : '# Preview: indexing is disabled by the HTML robots meta tag.\n'}`);
  await writeFile(path.join(output, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/contact'], exclude: [] }, null, 2));
  // The privacy notice is a required runtime page, with the same preview policy.
  let privacy = await readFile(path.join(root, 'prywatnosc.html'), 'utf8');
  privacy = privacy.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${base ? 'index, follow' : 'noindex, follow'}">`);
  if (base) privacy = privacy.replace('</head>', `<link rel="canonical" href="${escape(new URL('prywatnosc', base).href)}">\n</head>`);
  await writeFile(path.join(output, 'prywatnosc.html'), privacy);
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
