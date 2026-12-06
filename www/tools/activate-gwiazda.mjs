import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const slug = 'dla-kogo-swieci-ta-gwiazda';
const pagePath = `piosenki/${slug}.html`;
const lyricsPath = `teksty/${slug}.html`;
const beginCard = '        <!-- gwiazda-release:start -->';
const endCard = '        <!-- gwiazda-release:end -->';
const publicationToken = kind => `__GWIAZDA_${kind}__`;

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

export async function planGwiazdaActivation({ root = projectRoot, youtubeUrl, uploadDate, now } = {}) {
  const data = validatePublicationData({ youtubeUrl, uploadDate, now });
  root = path.resolve(root);
  const [draftPage, draftLyrics, draftCard, index, build, headers, existingPage, existingLyrics] = await Promise.all([
    readFile(path.join(root, `drafts/${slug}.html`), 'utf8'),
    readFile(path.join(root, `drafts/${slug}-tekst.html`), 'utf8'),
    readFile(path.join(root, `drafts/${slug}-card.html`), 'utf8'),
    readFile(path.join(root, 'index.html'), 'utf8'),
    readFile(path.join(root, 'tools/build-site.mjs'), 'utf8'),
    readFile(path.join(root, '_headers'), 'utf8'),
    optionalRead(path.join(root, pagePath)),
    optionalRead(path.join(root, lyricsPath)),
  ]);
  if (!draftPage.includes(publicationToken('YOUTUBE_ID')) || !draftPage.includes(publicationToken('UPLOAD_DATE'))) {
    throw new Error('Szkic nagrania nie zawiera wymaganych pól publikacji.');
  }
  const completedPage = normalize(draftPage)
    .replaceAll(publicationToken('YOUTUBE_ID'), data.videoId)
    .replaceAll(publicationToken('UPLOAD_DATE'), data.uploadDate);
  const completedLyrics = normalize(draftLyrics);
  const completedCard = `${beginCard}\n${normalize(draftCard).trimEnd()}\n${endCard}`;
  if ([completedPage, completedLyrics, completedCard].some(draft => /__GWIAZDA_[A-Z_]+__/.test(draft))) {
    throw new Error('W szkicu pozostały nierozpoznane pola publikacji.');
  }
  const songPages = [
    { relative: pagePath, before: existingPage, completed: completedPage },
    { relative: lyricsPath, before: existingLyrics, completed: completedLyrics },
  ].map(({ relative, before, completed }) => {
    if (before !== null && normalize(before) !== completed) {
      throw new Error(`Istniejąca ${relative} różni się od gotowego szkicu. Sprawdź różnice ręcznie przed aktywacją.`);
    }
    return { relative, before, after: before ?? completed };
  });

  // All required downloads and images must exist before any source file changes.
  const assetPaths = [`assets/lyrics/${slug}-tekst.pdf`, ...[480, 768, 1280].map(width => `assets/songs/${slug}-${width}.jpg`)];
  for (const relative of assetPaths) {
    let bytes;
    try { bytes = await readFile(path.join(root, relative)); } catch (error) {
      if (error.code === 'ENOENT') throw new Error(`Brakuje wymaganego pliku: ${relative}`);
      throw error;
    }
    if (relative.endsWith('.pdf') ? bytes.subarray(0, 5).toString() !== '%PDF-' : !bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
      throw new Error(`Niepoprawny format wymaganego pliku: ${relative}`);
    }
  }

  let nextIndex = normalize(index);
  const markedCard = nextIndex.match(/        <!-- gwiazda-release:start -->\n[\s\S]*?        <!-- gwiazda-release:end -->/g) || [];
  if (markedCard.length) {
    if (markedCard.length !== 1 || markedCard[0] !== completedCard) throw new Error('Istniejąca karta Gwiazdy różni się od gotowego szkicu.');
  } else {
    if (nextIndex.includes(slug) || nextIndex.includes('gwiazda-release:')) throw new Error('Na stronie głównej jest już nieoznaczona lub niekompletna karta Gwiazdy.');
    const grid = /(<div id="song-grid" class="song-grid">[\s\S]*?)(\n      <\/div>\n    <\/section>)/g;
    if ([...nextIndex.matchAll(grid)].length !== 1) throw new Error('Nie znaleziono jednoznacznego miejsca na kartę w song-grid.');
    nextIndex = nextIndex.replace(grid, `$1\n${completedCard}$2`);
  }
  nextIndex = nextIndex.replaceAll('\n', eolOf(index));

  const declarations = [...build.matchAll(/^const contentPages = \[([^\]\r\n]*)\];/gm)];
  if (declarations.length !== 1 || !/^'[^']+'(?:, '[^']+')*$/.test(declarations[0][1])) {
    throw new Error('Lista contentPages zmieniła format; sprawdź rejestrację strony ręcznie.');
  }
  const pages = [...declarations[0][1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  if (pages.filter(name => name === pagePath).length > 1) throw new Error('Strona Gwiazdy jest powielona w contentPages.');
  const nextBuild = pages.includes(pagePath) ? build : build.replace(declarations[0][0], `const contentPages = [${declarations[0][1]}, '${pagePath}'];`);

  const pdfPath = `/assets/lyrics/${slug}-tekst.pdf`;
  const headerBlock = `${pdfPath}\n  Content-Disposition: attachment; filename="${slug}-tekst.pdf"\n  Link: <https://szkolnehiciory.pl/teksty/${slug}>; rel="canonical"\n  Cache-Control: public, max-age=0, must-revalidate`;
  const headerText = normalize(headers);
  const blocks = headerText.split(/\n(?=\/)/).filter(block => block.split('\n')[0] === pdfPath);
  if (blocks.length && (blocks.length !== 1 || blocks[0].trimEnd() !== headerBlock)) throw new Error('Istniejące nagłówki PDF Gwiazdy wymagają ręcznego sprawdzenia.');
  if (!blocks.length && headerText.includes(pdfPath)) throw new Error('Nie można jednoznacznie dodać nagłówków PDF Gwiazdy.');
  const nextHeaders = blocks.length ? headers : `${headerText.trimEnd()}\n\n${headerBlock}\n`.replaceAll('\n', eolOf(headers));

  const files = [
    ...songPages,
    { relative: 'index.html', before: index, after: nextIndex },
    { relative: 'tools/build-site.mjs', before: build, after: nextBuild },
    { relative: '_headers', before: headers, after: nextHeaders },
  ].filter(file => file.before !== file.after);
  return { root, videoId: data.videoId, uploadDate: data.uploadDate, files };
}

export async function activateGwiazda(options = {}) {
  const plan = await planGwiazdaActivation(options);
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

function parseArgs(args) {
  const options = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run' && options.dryRun === undefined) options.dryRun = true;
    else if (arg === '--youtube-url' && options.youtubeUrl === undefined && args[i + 1] && !args[i + 1].startsWith('--')) options.youtubeUrl = args[++i];
    else if (arg === '--upload-date' && options.uploadDate === undefined && args[i + 1] && !args[i + 1].startsWith('--')) options.uploadDate = args[++i];
    else throw new Error(`Nieznany, powtórzony lub niekompletny argument: ${arg}`);
  }
  return options;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.slice(2).length === 1 && process.argv[2] === '--help') {
    console.log('node tools/activate-gwiazda.mjs --youtube-url "https://www.youtube.com/watch?v=ID" --upload-date "YYYY-MM-DD" [--dry-run]\nPodaj prawdziwy link opublikowanego filmu i rzeczywistą datę przesłania z YouTube. Skrypt zmienia tylko lokalne źródła; nie buduje ani nie wdraża strony.');
  } else {
    try {
      const result = await activateGwiazda(parseArgs(process.argv.slice(2)));
      console.log(`${result.dryRun ? 'Plan zmian' : 'Zmienione pliki'}: ${result.changed.join(', ') || 'brak — publikacja jest już aktywowana z tymi danymi'}`);
    } catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
