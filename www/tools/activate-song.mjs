import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export function validatePublicationData({ youtubeUrl, uploadDate, now = new Date() }) {
  let url;
  try { url = new URL(youtubeUrl); } catch { throw new Error('Podaj pełny adres filmu YouTube przez --youtube-url.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) {
    throw new Error('Adres filmu musi być adresem HTTPS YouTube bez danych logowania, portu i fragmentu.');
  }
  let videoId;
  if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
    if (url.searchParams.getAll('v').length === 1) videoId = url.searchParams.get('v');
  } else if (url.hostname === 'youtu.be') {
    videoId = url.pathname.slice(1);
  }
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId || '')) throw new Error('Wymagany jest adres youtube.com/watch?v=ID lub youtu.be/ID z 11-znakowym ID filmu.');

  // Use the actual upload date from YouTube; never infer it from activation time.
  const date = typeof uploadDate === 'string' && uploadDate.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2}))?$/);
  if (!date) throw new Error('Podaj rzeczywistą datę przesłania przez --upload-date (YYYY-MM-DD lub ISO 8601 ze strefą).');
  const [, y, m, d, h, min, sec, zone] = date;
  const year = Number(y), month = Number(m), day = Number(d);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const invalidZone = zone && zone !== 'Z' && (Number(zone.slice(1, 3)) > 14 || Number(zone.slice(4)) > 59 || (Number(zone.slice(1, 3)) === 14 && Number(zone.slice(4)) !== 0));
  const timestamp = Date.parse(uploadDate);
  if (year < 2005 || month < 1 || month > 12 || day < 1 || day > daysInMonth ||
      (h !== undefined && (Number(h) > 23 || Number(min) > 59 || Number(sec) > 59)) || invalidZone ||
      !Number.isFinite(timestamp) || timestamp > now.getTime()) {
    throw new Error('Data przesłania musi być poprawną, rzeczywistą datą kalendarzową i nie może być przyszła.');
  }
  return { videoId, uploadDate };
}

const eolOf = text => text.includes('\r\n') ? '\r\n' : '\n';
const normalize = text => text.replace(/\r\n/g, '\n');
async function optionalRead(filename) {
  try { return await readFile(filename, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

export function insertSongCard(index, draftCard, slug, marker) {
  const begin = `        <!-- ${marker}:start -->`;
  const end = `        <!-- ${marker}:end -->`;
  const card = `${begin}\n${normalize(draftCard).trimEnd()}\n${end}`;
  const page = normalize(index);
  if (page.includes(begin) || page.includes(end)) {
    if (page.split(begin).length === 2 && page.split(end).length === 2 && page.includes(card)) return index;
    throw new Error(`Istniejąca karta „${slug}” różni się od gotowego szkicu.`);
  }
  if (page.includes(slug)) throw new Error(`Na stronie głównej jest już nieoznaczona karta „${slug}”.`);
  const grid = /(<div id="song-grid" class="song-grid">[\s\S]*?)(\n      <\/div>\n    <\/section>)/g;
  if ([...page.matchAll(grid)].length !== 1) throw new Error('Nie znaleziono jednoznacznego miejsca na kartę w song-grid.');
  return page.replace(grid, (_match, start, finish) => `${start}\n${card}${finish}`).replaceAll('\n', eolOf(index));
}

export async function readSongAssets(root, slug, extraImages = []) {
  const filenames = [`assets/lyrics/${slug}-tekst.pdf`, ...[480, 768, 1280].map(width => `assets/songs/${slug}-${width}.jpg`), ...extraImages];
  return Promise.all(filenames.map(async relative => {
    let bytes;
    try { bytes = await readFile(path.join(root, relative)); } catch (error) {
      if (error.code === 'ENOENT') throw new Error(`Brakuje wymaganego pliku: ${relative}`);
      throw error;
    }
    if (relative.endsWith('.pdf') ? bytes.subarray(0, 5).toString() !== '%PDF-' : !bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
      throw new Error(`Niepoprawny format wymaganego pliku: ${relative}`);
    }
    return { relative, bytes };
  }));
}

export async function planSongActivation({ slug, marker, tokenPrefix, prepareDraft }, options = {}) {
  let { root = projectRoot } = options;
  const { youtubeUrl, uploadDate, now } = options;
  const data = validatePublicationData({ youtubeUrl, uploadDate, now });
  root = path.resolve(root);
  const pagePath = `piosenki/${slug}.html`;
  const publicationToken = kind => `__${tokenPrefix}_${kind}__`;
  const [draftPage, draftCard, index, build, headers, existingPage] = await Promise.all([
    readFile(path.join(root, `drafts/${slug}.html`), 'utf8'),
    readFile(path.join(root, `drafts/${slug}-card.html`), 'utf8'),
    readFile(path.join(root, 'index.html'), 'utf8'),
    readFile(path.join(root, 'tools/build-site.mjs'), 'utf8'),
    readFile(path.join(root, '_headers'), 'utf8'),
    optionalRead(path.join(root, pagePath)),
  ]);
  if (!draftPage.includes(publicationToken('YOUTUBE_ID')) || !draftPage.includes(publicationToken('UPLOAD_DATE'))) {
    throw new Error('Szkic nie zawiera wymaganych pól publikacji.');
  }
  const basePage = normalize(draftPage)
    .replaceAll(publicationToken('YOUTUBE_ID'), data.videoId)
    .replaceAll(publicationToken('UPLOAD_DATE'), data.uploadDate);
  const { completedPage, previousPage, extraImages } = prepareDraft ? prepareDraft(basePage, data, options) : { completedPage: basePage };
  if ([completedPage, draftCard].some(draft => draft.includes(`__${tokenPrefix}_`))) {
    throw new Error('W szkicu pozostały nierozpoznane pola publikacji.');
  }
  const existingMatches = existingPage !== null && normalize(existingPage) === completedPage;
  if (existingPage !== null && !existingMatches && normalize(existingPage) !== previousPage) {
    throw new Error(`Istniejąca ${pagePath} różni się od gotowego szkicu. Sprawdź różnice ręcznie przed aktywacją.`);
  }

  // All required downloads and images must exist before any source file changes.
  await readSongAssets(root, slug, extraImages);
  const nextIndex = insertSongCard(index, draftCard, slug, marker);

  const declarations = [...build.matchAll(/^const contentPages = \[([^\]\r\n]*)\];/gm)];
  if (declarations.length !== 1 || !/^'[^']+'(?:, '[^']+')*$/.test(declarations[0][1])) {
    throw new Error('Lista contentPages zmieniła format; sprawdź rejestrację strony ręcznie.');
  }
  const pages = [...declarations[0][1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  if (pages.filter(name => name === pagePath).length > 1) throw new Error(`Strona „${slug}” jest powielona w contentPages.`);
  const nextBuild = pages.includes(pagePath) ? build : build.replace(declarations[0][0], `const contentPages = [${declarations[0][1]}, '${pagePath}'];`);

  const pdfPath = `/assets/lyrics/${slug}-tekst.pdf`;
  const headerBlock = `${pdfPath}\n  Content-Disposition: attachment; filename="${slug}-tekst.pdf"\n  Link: <https://szkolnehiciory.pl/piosenki/${slug}>; rel="canonical"\n  Cache-Control: public, max-age=0, must-revalidate`;
  const headerText = normalize(headers);
  const blocks = headerText.split(/\n(?=\/)/).filter(block => block.split('\n')[0] === pdfPath);
  if (blocks.length && (blocks.length !== 1 || blocks[0].trimEnd() !== headerBlock)) throw new Error(`Istniejące nagłówki PDF „${slug}” wymagają ręcznego sprawdzenia.`);
  if (!blocks.length && headerText.includes(pdfPath)) throw new Error(`Nie można jednoznacznie dodać nagłówków PDF „${slug}”.`);
  const nextHeaders = blocks.length ? headers : `${headerText.trimEnd()}\n\n${headerBlock}\n`.replaceAll('\n', eolOf(headers));

  const files = [
    { relative: pagePath, before: existingPage, after: existingMatches ? existingPage : completedPage },
    { relative: 'index.html', before: index, after: nextIndex },
    { relative: 'tools/build-site.mjs', before: build, after: nextBuild },
    { relative: '_headers', before: headers, after: nextHeaders },
  ].filter(file => file.before !== file.after);
  return { root, videoId: data.videoId, uploadDate: data.uploadDate, files };
}

export async function activateSong(song, options = {}) {
  const plan = await planSongActivation(song, options);
  const changed = plan.files.map(file => file.relative);
  if (options.dryRun) return { changed, dryRun: true };
  const attempted = [];
  try {
    for (const file of plan.files) {
      // Recheck the reviewed source immediately before writing it.
      if (await optionalRead(path.join(plan.root, file.relative)) !== file.before) throw new Error(`Plik zmienił się podczas aktywacji: ${file.relative}`);
      attempted.push(file);
      await writeFile(path.join(plan.root, file.relative), file.after);
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const file of attempted.reverse()) {
      try {
        if (file.before === null) await rm(path.join(plan.root, file.relative), { force: true });
        else await writeFile(path.join(plan.root, file.relative), file.before);
      } catch (rollbackError) { rollbackErrors.push(`${file.relative}: ${rollbackError.message}`); }
    }
    if (rollbackErrors.length) throw new Error(`${error.message}\nNie udało się wycofać zmian: ${rollbackErrors.join('; ')}`, { cause: error });
    throw error;
  }
  return { changed, dryRun: false };
}

function parseArgs(args, extraFlags = []) {
  const options = {};
  const valueFlags = new Map([['--youtube-url', 'youtubeUrl'], ['--upload-date', 'uploadDate'], ...extraFlags]);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const option = valueFlags.get(arg);
    if (arg === '--dry-run' && options.dryRun === undefined) options.dryRun = true;
    else if (option && options[option] === undefined && args[i + 1] && !args[i + 1].startsWith('--')) options[option] = args[++i];
    else throw new Error(`Nieznany, powtórzony lub niekompletny argument: ${arg}`);
  }
  return options;
}

export async function runSongActivation(scriptUrl, song) {
  if (!process.argv[1] || path.resolve(process.argv[1]) !== fileURLToPath(scriptUrl)) return;
  if (process.argv.slice(2).length === 1 && process.argv[2] === '--help') {
    const usage = song.usage ?? '--youtube-url "ADRES FILMU" --upload-date "YYYY-MM-DD"';
    console.log(`node tools/${path.basename(fileURLToPath(scriptUrl))} ${usage} [--dry-run]\nPodaj adresy własnych opublikowanych filmów i rzeczywiste daty przesłania z YouTube. Skrypt zmienia tylko lokalne źródła.`);
  } else {
    try {
      const result = await activateSong(song, parseArgs(process.argv.slice(2), song.extraFlags));
      console.log(`${result.dryRun ? 'Plan zmian' : 'Zmienione pliki'}: ${result.changed.join(', ') || 'brak — publikacja jest już aktywowana z tymi danymi'}`);
    } catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
