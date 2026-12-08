import { activateSong, runSongActivation, validatePublicationData } from './activate-song.mjs';

const vocalBlock = /^[ \t]*<!-- wspolny-stol-vocal:start -->\n[\s\S]*?^[ \t]*<!-- wspolny-stol-vocal:end -->\n/gm;
export const vocalMarkers = /^[ \t]*<!-- wspolny-stol-vocal:(?:start|end) -->\r?\n/gm;
export const vocalCover = 'assets/songs/wspolny-stol-wokal-dzieciecy-1280.jpg';

function prepareDraft(page, rap, { vocalYoutubeUrl, vocalUploadDate, now }) {
  const singlePage = page.replace(vocalBlock, '').replace('Filmy odtwarza YouTube.', 'Film odtwarza YouTube.');
  if (vocalYoutubeUrl === undefined && vocalUploadDate === undefined) return { completedPage: singlePage };
  if (!vocalYoutubeUrl || !vocalUploadDate) {
    throw new Error('Podaj oba pola wokalu dziecięcego: --vocal-youtube-url i --vocal-upload-date.');
  }
  let vocal;
  try {
    vocal = validatePublicationData({ youtubeUrl: vocalYoutubeUrl, uploadDate: vocalUploadDate, now });
  } catch (error) {
    throw new Error(`Wokal dziecięcy: ${error.message}`, { cause: error });
  }
  if (vocal.videoId === rap.videoId) throw new Error('Każde nagranie musi mieć własny identyfikator filmu YouTube.');
  if (!page.includes('__WSPOLNY_STOL_VOCAL_YOUTUBE_ID__') || !page.includes('__WSPOLNY_STOL_VOCAL_UPLOAD_DATE__')) {
    throw new Error('Szkic nie zawiera wymaganych pól publikacji wokalu dziecięcego.');
  }
  return {
    completedPage: page.replace(vocalMarkers, '')
      .replaceAll('__WSPOLNY_STOL_VOCAL_YOUTUBE_ID__', vocal.videoId)
      .replaceAll('__WSPOLNY_STOL_VOCAL_UPLOAD_DATE__', vocal.uploadDate),
    previousPage: singlePage,
    extraImages: [vocalCover],
  };
}

export const wspolnyStol = {
  slug: 'wspolny-stol',
  marker: 'wspolny-stol-release',
  tokenPrefix: 'WSPOLNY_STOL',
  prepareDraft,
  extraFlags: [['--vocal-youtube-url', 'vocalYoutubeUrl'], ['--vocal-upload-date', 'vocalUploadDate']],
  usage: '--youtube-url "ADRES WERSJI RAPOWEJ" --upload-date "YYYY-MM-DD" [--vocal-youtube-url "ADRES WOKALU DZIECIĘCEGO" --vocal-upload-date "YYYY-MM-DD"]',
};

export const activateWspolnyStol = options => activateSong(wspolnyStol, options);

await runSongActivation(import.meta.url, wspolnyStol);
