'use strict';

document.documentElement.classList.add('js');

// Keep links to the old home-page contact section working.
function followLegacyContactLink() {
  if (location.hash === '#kontakt') location.replace('/kontakt');
}
followLegacyContactLink();
window.addEventListener('hashchange', followLegacyContactLink);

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
