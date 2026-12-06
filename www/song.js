'use strict';

const lyricsLink = document.querySelector('#tekst');

// Links shared before lyrics moved still open the lyrics page.
function followLegacyLyricsLink() {
  if (location.hash === '#tekst') location.replace(lyricsLink.href);
}
followLegacyLyricsLink();
window.addEventListener('hashchange', followLegacyLyricsLink);

// A play link from the catalogue can start the video when the browser permits it.
if (location.hash === '#odtworz') {
  const player = document.querySelector('#odtworz iframe');
  const embed = new URL(player.src);
  embed.searchParams.set('autoplay', '1');
  player.src = embed.href;
}
