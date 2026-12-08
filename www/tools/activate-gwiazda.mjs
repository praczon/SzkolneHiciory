import { activateSong, planSongActivation, runSongActivation } from './activate-song.mjs';

export { validatePublicationData } from './activate-song.mjs';

const gwiazda = {
  slug: 'dla-kogo-swieci-ta-gwiazda',
  marker: 'gwiazda-release',
  tokenPrefix: 'GWIAZDA',
};

export const planGwiazdaActivation = options => planSongActivation(gwiazda, options);
export const activateGwiazda = options => activateSong(gwiazda, options);

await runSongActivation(import.meta.url, gwiazda);
