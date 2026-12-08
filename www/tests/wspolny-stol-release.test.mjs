import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { projectRoot } from '../tools/build-site.mjs';
import { activateWspolnyStol, vocalCover } from '../tools/activate-wspolny-stol.mjs';

const songPage = 'piosenki/wspolny-stol.html';
const pdf = 'assets/lyrics/wspolny-stol-tekst.pdf';
const title = 'Wspólny stół (Hej, stop! Odłóż ten mop!) | Świąteczny rap dla dzieci';
const targets = [songPage, 'index.html', 'tools/build-site.mjs', '_headers'];
// Existing channel IDs serve as test values only inside temporary fixtures.
const rap = { youtubeUrl: 'https://youtu.be/ySdRRowFhBw', uploadDate: '2026-12-01', now: new Date('2026-12-07T12:00:00Z') };
const vocals = { vocalYoutubeUrl: 'https://www.youtube.com/watch?v=qEiEVDyPcsI', vocalUploadDate: '2026-12-02T09:00:00Z' };

async function fixture(t) {
  const tmp = path.resolve(os.tmpdir());
  const root = await mkdtemp(path.join(tmp, 'szkolne-wspolny-stol-test-'));
  t.after(async () => {
    assert.equal(path.dirname(root), tmp);
    assert(path.basename(root).startsWith('szkolne-wspolny-stol-test-'));
    await rm(root, { recursive: true, force: true });
  });
  for (const relative of ['index.html', 'kontakt.html', 'prywatnosc.html', 'piosenki', '404.html', 'styles.css', 'app.js', 'song.js', 'contact.js', 'lyrics.js', '_headers', 'assets', 'drafts', 'tools']) {
    await cp(path.join(projectRoot, relative), path.join(root, relative), { recursive: true });
  }
  // Start with an unpublished song even after the release is live.
  await rm(path.join(root, songPage), { force: true });
  const indexPath = path.join(root, 'index.html');
  const index = await readFile(indexPath, 'utf8');
  await writeFile(indexPath, index.replace(/\s*<!-- wspolny-stol-release:start -->[\s\S]*?<!-- wspolny-stol-release:end -->/, ''));
  const buildPath = path.join(root, 'tools/build-site.mjs');
  const build = await readFile(buildPath, 'utf8');
  await writeFile(buildPath, build.replace(`, '${songPage}'`, ''));
  const headersPath = path.join(root, '_headers');
  const headers = await readFile(headersPath, 'utf8');
  await writeFile(headersPath, headers.replace(/^\/assets\/lyrics\/wspolny-stol-tekst\.pdf(?:\r?\n[ \t][^\r\n]*)*\r?\n?/m, ''));
  return root;
}

const videoObjects = page => Array.from(page.matchAll(/<script type="application\/ld\+json">([^\n]+)<\/script>/g), match => JSON.parse(match[1]));

test('one page and shared PDF are activated with both recordings and their own metadata', async t => {
  const root = await fixture(t);
  const read = relative => readFile(path.join(root, relative), 'utf8');
  const buildUrl = pathToFileURL(path.join(root, 'tools/build-site.mjs'));
  const inactiveBuild = await import(buildUrl.href);
  await inactiveBuild.buildSite({ root, siteUrl: 'https://school.test' });
  await assert.rejects(() => read(`dist/${songPage}`), { code: 'ENOENT' });
  await assert.rejects(() => read(`dist/${pdf}`), { code: 'ENOENT' });
  await assert.rejects(() => read(`dist/${vocalCover}`), { code: 'ENOENT' });
  assert.doesNotMatch(await read('dist/index.html'), /data-song="wspolny-stol"/);

  const options = { root, ...rap, ...vocals };
  const before = await Promise.all(targets.slice(1).map(read));
  await assert.rejects(() => activateWspolnyStol({ ...options, vocalUploadDate: undefined }), /oba pola/);
  await assert.rejects(() => activateWspolnyStol({ ...options, vocalYoutubeUrl: rap.youtubeUrl }), /własny identyfikator/);
  assert.deepEqual(await activateWspolnyStol({ ...options, dryRun: true }), { changed: targets, dryRun: true });
  assert.deepEqual(await Promise.all(targets.slice(1).map(read)), before);
  await assert.rejects(() => read(songPage), { code: 'ENOENT' });

  assert.deepEqual(await activateWspolnyStol(options), { changed: targets, dryRun: false });
  const page = await read(songPage);
  assert.deepEqual(videoObjects(page).map(video => [video['@id'].split('#')[1], video.name, video.duration, video.uploadDate, video.url]), [
    ['wokal-dzieciecy', title, 'PT2M36.8S', vocals.vocalUploadDate, vocals.vocalYoutubeUrl],
    ['wersja-rapowa', title, 'PT2M10.8S', rap.uploadDate, 'https://www.youtube.com/watch?v=ySdRRowFhBw'],
  ]);
  assert.match(page, /Wokal dziecięcy<\/span><time datetime="PT2M36.8S">2:37/);
  assert.match(page, /Wersja rapowa<\/span><time datetime="PT2M10.8S">2:11/);
  assert(videoObjects(page)[0].thumbnailUrl[0].endsWith(vocalCover));
  assert.equal(page.match(new RegExp(`${pdf}" download`, 'g'))?.length, 1);
  assert.doesNotMatch(page, /__WSPOLNY_STOL_|wspolny-stol-vocal:/);
  assert.deepEqual(await activateWspolnyStol(options), { changed: [], dryRun: false });
  assert.equal((await read('index.html')).match(/data-song="wspolny-stol"/g)?.length, 1);
  assert.match(await read('_headers'), /filename="wspolny-stol-tekst.pdf"/);

  // Load the module again after activation updates contentPages.
  buildUrl.search = 'activated';
  const activatedBuild = await import(buildUrl.href);
  await activatedBuild.buildSite({ root, siteUrl: 'https://school.test' });
  assert.match(await read(`dist/${songPage}`), /rel="canonical" href="https:\/\/school.test\/piosenki\/wspolny-stol"/);
  assert.equal((await read('dist/sitemap.xml')).match(/\/piosenki\/wspolny-stol<\/loc>/g)?.length, 1);
  assert.match(await read(`dist/${pdf}`), /^%PDF-/);
  assert.deepEqual((await readFile(path.join(root, 'dist', vocalCover))).subarray(0, 3), Buffer.from([0xff, 0xd8, 0xff]));
});

test('the legacy arguments activate rap alone and the same page can then receive the child vocal', async t => {
  const root = await fixture(t);
  const options = { root, ...rap };
  assert.deepEqual(await activateWspolnyStol(options), { changed: targets, dryRun: false });
  const page = await readFile(path.join(root, songPage), 'utf8');
  assert.deepEqual(videoObjects(page).map(video => video.duration), ['PT2M10.8S']);
  assert.doesNotMatch(page, /wokal-dzieciecy|__WSPOLNY_STOL_/);
  assert.deepEqual(await activateWspolnyStol({ ...options, ...vocals }), { changed: [songPage], dryRun: false });
  await assert.rejects(() => activateWspolnyStol(options), /różni się/);
});
