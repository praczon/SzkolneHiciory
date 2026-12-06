'use strict';

document.documentElement.classList.add('js');

// Keep links to the old home-page contact section working.
function followLegacyContactLink() {
  if (location.hash === '#kontakt') location.replace('/kontakt');
}
followLegacyContactLink();
window.addEventListener('hashchange', followLegacyContactLink);

const dialog = document.querySelector('#song-dialog');
const content = document.querySelector('#dialog-content');
let lastTrigger;
let lastScrollY = 0;
const escapeHTML = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// HTML is the source of the catalogue; links work even without JavaScript.
const songs = new Map([...document.querySelectorAll('.song-card')].map(card => [card.dataset.song, {
  videoId: card.dataset.video, title: card.querySelector('h3').textContent.trim(),
  description: card.querySelector('.song-description').textContent.trim(),
  label: card.dataset.label, duration: card.querySelector('.duration').textContent.trim(),
}]));

document.querySelector('#song-grid').addEventListener('click', event => {
  const trigger = event.target.closest('a[data-play]');
  if (!trigger || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      !['http:', 'https:'].includes(location.protocol) || typeof dialog.showModal !== 'function') return;
  const song = songs.get(trigger.dataset.play);
  if (!song || !/^[A-Za-z0-9_-]{11}$/.test(song.videoId)) return;
  event.preventDefault();
  lastTrigger = trigger;
  lastScrollY = window.scrollY;
  content.innerHTML = `<p class="dialog-tag">${escapeHTML(song.label)} · ${escapeHTML(song.duration)}</p><h2 id="dialog-title" class="dialog-title">${escapeHTML(song.title)}</h2><p class="dialog-description">${escapeHTML(song.description)}</p><div class="video-stage"></div><p class="dialog-info">Napisy karaoke są dostępne w filmie. Jeśli odtwarzacz nie działa, otwórz nagranie na YouTube.</p><a class="button primary video-external" href="https://www.youtube.com/watch?v=${song.videoId}" target="_blank" rel="noopener noreferrer"><svg class="youtube-icon" aria-hidden="true"><use href="#icon-youtube"/></svg>Otwórz na YouTube<span class="sr-only"> — nowa karta</span></a>`;
  dialog.showModal();
  document.body.classList.add('dialog-open');
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${song.videoId}?autoplay=1&playsinline=1&rel=0`;
  frame.title = song.title;
  frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  content.querySelector('.video-stage').append(frame);
  document.querySelector('.dialog-close').focus();
});

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  content.replaceChildren(); // Stops video/audio and removes the external player.
  document.body.classList.remove('dialog-open');
  if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
  // Keep the visitor at the song rather than jumping back to the introduction.
  if (Math.abs(window.scrollY - lastScrollY) > 2) window.scrollTo({ top: lastScrollY, behavior: 'instant' });
});

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
menu.hidden = false;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }
});
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape') { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); }
});
