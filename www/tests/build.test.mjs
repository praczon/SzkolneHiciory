import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { buildSite, projectRoot } from '../tools/build-site.mjs';

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'szkolne-seo-test-'));
  for (const name of ['index.html', 'kontakt.html', 'prywatnosc.html', 'piosenki', '404.html', 'styles.css', 'app.js', 'contact.js', 'lyrics.js', '_headers', 'assets']) {
    await cp(path.join(projectRoot, name), path.join(root, name), { recursive: true });
  }
  await writeFile(path.join(root, '.env'), 'PRIVATE_KEY=not-for-deployment');
  await writeFile(path.join(root, 'README.md'), 'Private project documentation');
  return root;
}

test('preview build stays noindex, has static songs, and excludes source/secrets', async () => {
  const root = await fixture();
  try {
    await buildSite({ root, siteUrl: '' });
    const output = path.join(root, 'dist');
    const html = await readFile(path.join(output, 'index.html'), 'utf8');
    assert(html.includes('noindex, follow'));
    assert(!html.includes('rel="canonical"'));
    assert(html.includes('href="/kontakt">Kontakt</a>'));
    assert(!html.includes('id="contact-form"'));
    assert(!html.includes('contact.js'));
    const contact = await readFile(path.join(output, 'kontakt.html'), 'utf8');
    assert(contact.includes('noindex, follow'));
    assert(!contact.includes('rel="canonical"'));
    assert(contact.includes('action="/api/contact"'));
    assert(contact.includes('src="/contact.js?'));
    const privacy = await readFile(path.join(output, 'prywatnosc.html'), 'utf8');
    assert(privacy.includes('noindex, follow'));
    assert(!privacy.includes('rel="canonical"'));
    const song = await readFile(path.join(output, 'piosenki/zostaw-nam-po-prostu-czas.html'), 'utf8');
    assert(song.includes('noindex, follow'));
    assert(!song.includes('rel="canonical"'));
    assert(song.includes('<iframe'));
    assert(song.includes('<details class="song-lyrics" id="tekst">'));
    assert(html.includes('href="/piosenki/zostaw-nam-po-prostu-czas#tekst"'));
    assert(song.includes('<script src="/lyrics.js?v=1" defer>'));
    for (const slug of ['zostaw-nam-po-prostu-czas', 'mikolaju-wskakuj-w-sanie']) {
      const page = await readFile(path.join(output, `piosenki/${slug}.html`), 'utf8');
      assert(page.includes(`href="/assets/lyrics/${slug}-tekst.pdf" download`));
      const pdf = await readFile(path.join(output, `assets/lyrics/${slug}-tekst.pdf`));
      assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    }
    assert((await readdir(output)).includes('lyrics.js'));
    assert(html.includes('href="https://www.youtube.com/watch?v=qEiEVDyPcsI"'));
    assert(html.includes('href="https://www.youtube.com/watch?v=ySdRRowFhBw"'));
    assert(!html.includes('mailto:')); assert(!html.includes('szkolnehiciory@gmail.com'));
    const names = await readdir(output);
    for (const privateName of ['.env', 'README.md', 'design', 'tests', 'functions', 'tools']) assert(!names.includes(privateName));
    assert(!names.includes('sitemap.xml'));
  } finally { assert(path.basename(root).startsWith('szkolne-seo-test-')); await rm(root, { recursive: true, force: true }); }
});

test('real HTTPS origin produces coherent canonical, OG, schema and sitemap; preview cleans them', async () => {
  const root = await fixture();
  try {
    await buildSite({ root, siteUrl: 'https://school.test' });
    const output = path.join(root, 'dist');
    let html = await readFile(path.join(output, 'index.html'), 'utf8');
    assert(html.includes('content="index, follow"'));
    assert(html.includes('rel="canonical" href="https://school.test/"'));
    assert(html.includes('content="https://school.test/assets/social-preview.png"'));
    assert(html.includes('"logo":"https://school.test/assets/logo.svg"'));
    assert((await readFile(path.join(output, 'sitemap.xml'), 'utf8')).includes('<loc>https://school.test/</loc>'));
    const privacy = await readFile(path.join(output, 'prywatnosc.html'), 'utf8');
    assert(privacy.includes('content="index, follow"'));
    assert(privacy.includes('rel="canonical" href="https://school.test/prywatnosc"'));
    const contact = await readFile(path.join(output, 'kontakt.html'), 'utf8');
    assert(contact.includes('rel="canonical" href="https://school.test/kontakt"'));
    assert((await readFile(path.join(output, 'sitemap.xml'), 'utf8')).includes('<loc>https://school.test/kontakt</loc>'));
    assert((await readFile(path.join(output, 'sitemap.xml'), 'utf8')).includes('<loc>https://school.test/prywatnosc</loc>'));
    for (const slug of ['zostaw-nam-po-prostu-czas', 'mikolaju-wskakuj-w-sanie']) {
      const song = await readFile(path.join(output, `piosenki/${slug}.html`), 'utf8');
      assert(song.includes(`rel="canonical" href="https://school.test/piosenki/${slug}"`));
      assert(song.includes('content="index, follow"'));
      assert((await readFile(path.join(output, 'sitemap.xml'), 'utf8')).includes(`<loc>https://school.test/piosenki/${slug}</loc>`));
    }
    assert((await readFile(path.join(output, '404.html'), 'utf8')).includes('noindex, follow'));
    assert(!(await readFile(path.join(output, 'sitemap.xml'), 'utf8')).includes('404'));
    await writeFile(path.join(output, 'accidental-secret.txt'), 'must be removed by clean build');
    await buildSite({ root, siteUrl: '' });
    html = await readFile(path.join(output, 'index.html'), 'utf8');
    assert(!html.includes('https://school.test/'));
    assert(!(await readFile(path.join(output, 'prywatnosc.html'), 'utf8')).includes('https://school.test/'));
    const names = await readdir(output);
    assert(!names.includes('sitemap.xml')); assert(!names.includes('accidental-secret.txt'));
    await assert.rejects(() => buildSite({ root, siteUrl: 'http://school.test' }));
  } finally { assert(path.basename(root).startsWith('szkolne-seo-test-')); await rm(root, { recursive: true, force: true }); }
});
