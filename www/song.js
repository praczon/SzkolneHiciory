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

function requestAutoplay(player) {
  const embed = new URL(player.src);
  embed.searchParams.set('autoplay', '1');
  player.src = embed.href;
}

// A catalogue play link requests playback. Tabs leave the iframe in place.
const player = document.querySelector('#odtworz iframe');
if (player && location.hash === '#odtworz') requestAutoplay(player);

const recordings = document.querySelector('[data-song-recordings]');
if (recordings) {
  const choices = Array.from(recordings.querySelectorAll('.song-recording-choice'));
  const panels = choices.map(choice => document.getElementById(choice.hash.slice(1)));

  function showRecording(selected, play = false) {
    choices.forEach((choice, index) => {
      const active = choice === selected;
      const panel = panels[index];
      const watch = panel.querySelector('.song-watch');
      const cover = watch.querySelector('img');
      const embed = watch.querySelector('template');
      const iframe = watch.querySelector('iframe');
      if (active) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
      panel.hidden = !active;
      if (!embed) return;
      cover.hidden = active;
      if (active && !iframe) {
        const content = embed.content.cloneNode(true);
        if (play) requestAutoplay(content.querySelector('iframe'));
        watch.append(content);
      }
      if (!active && iframe) iframe.remove();
    });
  }

  function syncRecording() {
    const linked = choices.find(choice => choice.hash === location.hash);
    const current = choices.find(choice => choice.hasAttribute('aria-current'));
    const useDefault = !location.hash || location.hash === '#odtworz';
    const fallback = useDefault ? choices[0] : current;
    showRecording(linked || fallback || choices[0], location.hash === '#odtworz');
  }

  recordings.addEventListener('click', event => {
    const choice = event.target.closest('.song-recording-choice');
    if (!choice || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== choice.hash) history.pushState(history.state, '', choice.hash);
    showRecording(choice, true);
  });

  syncRecording();
  window.addEventListener('hashchange', syncRecording);
}
