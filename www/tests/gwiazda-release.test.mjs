import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { projectRoot } from '../tools/build-site.mjs';
import { activateGwiazda, validatePublicationData } from '../tools/activate-gwiazda.mjs';

const slug = 'dla-kogo-swieci-ta-gwiazda';
// Reuse a real, existing channel video only inside temporary test fixtures.
const publication = { youtubeUrl: 'https://youtu.be/qEiEVDyPcsI', uploadDate: '2026-11-29T14:51:42-08:00', now: new Date('2026-12-07T12:00:00Z') };
const targets = [`piosenki/${slug}.html`, 'index.html', 'tools/build-site.mjs', '_headers'];

async function snapshot(root) {
  return Promise.all(targets.map(async relative => {
    try { return await readFile(path.join(root, relative), 'utf8'); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  }));
}

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'szkolne-gwiazda-test-'));
  t.after(async () => {
    assert(path.basename(root).startsWith('szkolne-gwiazda-test-'));
    await rm(root, { recursive: true, force: true });
  });
  for (const relative of ['index.html', 'kontakt.html', 'prywatnosc.html', 'piosenki', '404.html', 'styles.css', 'app.js', 'contact.js', 'lyrics.js', '_headers', 'assets', 'drafts', 'tools']) {
    await cp(path.join(projectRoot, relative), path.join(root, relative), { recursive: true });
  }
  // Keep the activation fixture unpublished even after the real release is live.
  await rm(path.join(root, `piosenki/${slug}.html`), { force: true });
  const indexPath = path.join(root, 'index.html');
  await writeFile(indexPath, (await readFile(indexPath, 'utf8')).replace(/\s*<!-- gwiazda-release:start -->[\s\S]*?<!-- gwiazda-release:end -->/, ''));
  const buildPath = path.join(root, 'tools/build-site.mjs');
  await writeFile(buildPath, (await readFile(buildPath, 'utf8')).replace(`, 'piosenki/${slug}.html'`, ''));
  const headersPath = path.join(root, '_headers');
  await writeFile(headersPath, (await readFile(headersPath, 'utf8')).replace(/\n\/assets\/lyrics\/dla-kogo-swieci-ta-gwiazda-tekst\.pdf\r?\n[\s\S]*?(?=\r?\n\/|$)/, '\n'));
  // Asset content is checked separately during publication preparation. These tiny
  // fixture-only files exercise the activator's presence/format preflight.
  await writeFile(path.join(root, `assets/lyrics/${slug}-tekst.pdf`), '%PDF-1.7\nfixture-only\n');
  for (const width of [480, 768, 1280]) await writeFile(path.join(root, `assets/songs/${slug}-${width}.jpg`), Buffer.from([0xff, 0xd8, 0xff, 0xe0]));
  return root;
}

test('inactive draft has the full six-part lyrics and stays outside production output', async t => {
  const root = await fixture(t);
  const draft = await readFile(path.join(root, `drafts/${slug}.html`), 'utf8');
  const parts = [...draft.matchAll(/<div class="song-lyric-part(?: is-chorus)?">\s*<h3>([^<]+)<\/h3>([\s\S]*?)<\/div>/g)];
  assert.deepEqual(parts.map(part => part[1]), ['Zwrotka 1', 'Refren', 'Zwrotka 2', 'Refren', 'Most', 'Refren końcowy']);
  assert.deepEqual(parts.map(part => [...part[2].matchAll(/<br>|<p>/g)].length), [8, 4, 8, 4, 4, 8]);
  assert(draft.includes('"duration":"PT3M13.2S"'));
  assert(draft.includes('<details class="song-lyrics" id="tekst">'));
  assert(draft.includes('data-copy-lyrics'));
  const fixtureBuild = await import(pathToFileURL(path.join(root, 'tools/build-site.mjs')).href);
  await fixtureBuild.buildSite({ root, siteUrl: 'https://school.test' });
  const dist = path.join(root, 'dist');
  assert(!(await readdir(dist)).includes('drafts'));
  assert(!(await readdir(path.join(dist, 'piosenki'))).includes(`${slug}.html`));
  for (const relative of ['index.html', 'sitemap.xml', 'piosenki/mikolaju-wskakuj-w-sanie.html']) {
    const output = await readFile(path.join(dist, relative), 'utf8');
    assert(!output.includes('__GWIAZDA_'));
    assert(!output.includes(slug));
  }
});

test('invalid video URLs and upload dates are rejected before any source edit', async t => {
  const root = await fixture(t);
  const before = await snapshot(root);
  const invalidCases = [
    { youtubeUrl: 'https://www.youtube.com/@szkolnehiciory' },
    { youtubeUrl: 'https://www.youtube.com.evil.test/watch?v=qEiEVDyPcsI' },
    { youtubeUrl: 'http://www.youtube.com/watch?v=qEiEVDyPcsI' },
    { youtubeUrl: 'https://www.youtube.com/watch?v=qEiEVDyPcsI&v=ySdRRowFhBw' },
    { youtubeUrl: 'https://youtu.be/not-a-valid-id' },
    { uploadDate: undefined },
    { uploadDate: '2026-02-30' },
    { uploadDate: '2026-12-08' },
    { uploadDate: '2026-12-01T25:00:00Z' },
    { uploadDate: '2026-12-01T12:00:00' },
    { uploadDate: '2026-12-01T12:00:00+14:30' },
  ];
  for (const invalid of invalidCases) {
    await assert.rejects(() => activateGwiazda({ root, ...publication, ...invalid }));
    assert.deepEqual(await snapshot(root), before);
  }
  assert.equal(validatePublicationData({ ...publication, youtubeUrl: 'https://www.youtube.com/watch?v=qEiEVDyPcsI&feature=shared' }).videoId, 'qEiEVDyPcsI');
  assert.equal(validatePublicationData({ ...publication, uploadDate: '2024-02-29' }).uploadDate, '2024-02-29');
});

test('missing assets, changed registration and conflicting pages fail without edits', async t => {
  const root = await fixture(t);
  await rm(path.join(root, `assets/songs/${slug}-480.jpg`));
  let before = await snapshot(root);
  await assert.rejects(() => activateGwiazda({ root, ...publication }), /Brakuje wymaganego pliku/);
  assert.deepEqual(await snapshot(root), before);
  await writeFile(path.join(root, `assets/songs/${slug}-480.jpg`), Buffer.from([0xff, 0xd8, 0xff]));
  const buildPath = path.join(root, 'tools/build-site.mjs');
  const build = await readFile(buildPath, 'utf8');
  await writeFile(buildPath, build.replace('const contentPages =', 'const renamedContentPages ='));
  before = await snapshot(root);
  await assert.rejects(() => activateGwiazda({ root, ...publication }), /contentPages/);
  assert.deepEqual(await snapshot(root), before);
  await writeFile(buildPath, build);
  await writeFile(path.join(root, `piosenki/${slug}.html`), 'Existing content must not be overwritten.');
  before = await snapshot(root);
  await assert.rejects(() => activateGwiazda({ root, ...publication }), /różni się/);
  assert.deepEqual(await snapshot(root), before);
});

test('dry-run is reviewable; activation builds the finished page and repeats without duplicate changes', async t => {
  const root = await fixture(t);
  const before = await snapshot(root);
  assert.deepEqual(await activateGwiazda({ root, ...publication, dryRun: true }), { changed: targets, dryRun: true });
  assert.deepEqual(await snapshot(root), before);
  assert.deepEqual(await activateGwiazda({ root, ...publication }), { changed: targets, dryRun: false });
  const activated = await snapshot(root);
  const [page, index, build, headers] = activated;
  for (const source of activated) assert(!source.includes('__GWIAZDA_'));
  assert(page.includes('"uploadDate":"2026-11-29T14:51:42-08:00"'));
  assert(page.includes('https://www.youtube-nocookie.com/embed/qEiEVDyPcsI?playsinline=1'));
  assert(page.includes(`href="/assets/lyrics/${slug}-tekst.pdf" download`));
  assert.equal(index.split(`data-song="${slug}"`).length - 1, 1);
  assert.equal(build.split(`'piosenki/${slug}.html'`).length - 1, 1);
  assert(headers.includes(`Content-Disposition: attachment; filename="${slug}-tekst.pdf"`));
  assert(headers.includes(`Link: <https://szkolnehiciory.pl/piosenki/${slug}>; rel="canonical"`));
  assert.deepEqual(await activateGwiazda({ root, ...publication }), { changed: [], dryRun: false });
  assert.deepEqual(await snapshot(root), activated);
  await assert.rejects(() => activateGwiazda({ root, ...publication, youtubeUrl: 'https://youtu.be/ySdRRowFhBw' }), /różni się/);
  assert.deepEqual(await snapshot(root), activated);

  // Load the fixture's changed module so its newly registered contentPages is used.
  const activatedBuild = await import(pathToFileURL(path.join(root, 'tools/build-site.mjs')).href);
  await activatedBuild.buildSite({ root, siteUrl: 'https://school.test' });
  const dist = path.join(root, 'dist');
  const outputPage = await readFile(path.join(dist, `piosenki/${slug}.html`), 'utf8');
  assert(outputPage.includes(`rel="canonical" href="https://school.test/piosenki/${slug}"`));
  assert(outputPage.includes('content="index, follow"'));
  assert(!outputPage.includes('__GWIAZDA_'));
  assert((await readFile(path.join(dist, 'sitemap.xml'), 'utf8')).includes(`<loc>https://school.test/piosenki/${slug}</loc>`));
  assert((await readFile(path.join(dist, 'index.html'), 'utf8')).includes(`data-song="${slug}"`));
  assert(!(await readdir(dist)).includes('drafts'));
});
