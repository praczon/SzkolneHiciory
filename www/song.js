'use strict';

const tabList = document.querySelector('.song-tabs');
const songTabs = Array.from(tabList.querySelectorAll('.song-tab'));
const songPanels = songTabs.map(tab => document.getElementById(tab.hash.slice(1)));

tabList.setAttribute('role', 'tablist');
songTabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', songPanels[index].id);
  songPanels[index].setAttribute('role', 'tabpanel');
  songPanels[index].tabIndex = 0;
});

function selectSongTab(selected) {
  songTabs.forEach((tab, index) => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    songPanels[index].hidden = !active;
  });
}

function syncSongTab() {
  const match = songTabs.find(tab => tab.hash === location.hash);
  selectSongTab(match || songTabs[0]);
}

function activateSongTab(tab) {
  selectSongTab(tab);
  history.replaceState(history.state, '', tab.hash);
}

tabList.addEventListener('click', event => {
  const tab = event.target.closest('.song-tab');
  if (!tab || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  activateSongTab(tab);
});

tabList.addEventListener('keydown', event => {
  const index = songTabs.indexOf(event.target);
  if (index < 0) return;
  let next;
  switch (event.key) {
    case 'ArrowLeft': next = (index + songTabs.length - 1) % songTabs.length; break;
    case 'ArrowRight': next = (index + 1) % songTabs.length; break;
    case 'Home': next = 0; break;
    case 'End': next = songTabs.length - 1; break;
    case ' ': next = index; break;
    default: return;
  }
  event.preventDefault();
  activateSongTab(songTabs[next]);
  songTabs[next].focus();
});

syncSongTab();
window.addEventListener('hashchange', syncSongTab);

// Only the catalogue play link requests autoplay. Tab changes leave the iframe in place.
if (location.hash === '#odtworz') {
  const player = document.querySelector('#odtworz iframe');
  const embed = new URL(player.src);
  embed.searchParams.set('autoplay', '1');
  player.src = embed.href;
}
