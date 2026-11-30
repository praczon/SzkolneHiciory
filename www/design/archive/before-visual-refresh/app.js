'use strict';

// Published repertoire, verified on https://www.youtube.com/@szkolnehiciory.
// Add a record here when the next song is published; do not invent video IDs.
const songs = [
  {
    id: 'zostaw-nam-czas', videoId: 'qEiEVDyPcsI',
    title: 'Zostaw nam po prostu czas',
    description: 'Świąteczna piosenka do wspólnego śpiewania — z napisami karaoke w filmie.',
    occasions: ['swieta'], label: 'Świąteczne spotkanie', duration: '2:02',
    keywords: 'święta świąteczna boże narodzenie karaoke',
  },
  {
    id: 'mikolaju-wskakuj', videoId: 'ySdRRowFhBw',
    title: 'Mikołaju, wskakuj w sanie!',
    description: 'Folkowa piosenka świąteczna z napisami karaoke. Na spotkanie z Mikołajem i wspólne świętowanie.',
    occasions: ['swieta', 'mikolajki'], label: 'Mikołajki · folk', duration: '2:18',
    keywords: 'mikołaj mikołajki święta świąteczna boże narodzenie folk karaoke',
  },
];
const grid = document.querySelector('#song-grid');
const dialog = document.querySelector('#song-dialog');
let lastTrigger = null;
const escapeHTML = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const videoUrl = s => `https://www.youtube.com/watch?v=${s.videoId}`;
const thumbnail = s => `https://i.ytimg.com/vi/${s.videoId}/hq720.jpg`;
grid.innerHTML=songs.map(s=>`<article class="song-card"><div class="song-cover"><img src="${thumbnail(s)}" width="1280" height="720" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="cover-tag">NAPISY KARAOKE</span><span class="duration">${s.duration}</span></div><div class="song-body"><h3>${escapeHTML(s.title)}</h3><p class="song-description">${escapeHTML(s.description)}</p><div class="song-bottom"><button type="button" class="song-preview" data-song="${s.id}" aria-label="Posłuchaj: ${escapeHTML(s.title)}"><svg aria-hidden="true"><use href="#icon-wideo"/></svg> Posłuchaj piosenki <span aria-hidden="true">↗</span></button></div></div></article>`).join('');

grid.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-song]');if(!trigger)return;
  const s=songs.find(s=>s.id===trigger.dataset.song);if(!s)return;
  lastTrigger=trigger;
  const inPage=location.protocol==='http:'||location.protocol==='https:';
  document.querySelector('#dialog-content').innerHTML=`<p class="dialog-tag">${s.label} · ${s.duration}</p><h2 id="dialog-title" class="dialog-title">${escapeHTML(s.title)}</h2><p class="dialog-description">${escapeHTML(s.description)}</p><div class="video-stage"><img src="${thumbnail(s)}" width="1280" height="720" alt="Miniatura piosenki ${escapeHTML(s.title)}" referrerpolicy="no-referrer">${inPage?'<button type="button" class="video-play"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 11 7-11 7Z"/></svg><span>Włącz film tutaj</span></button>':''}</div><div class="dialog-badges"><span>Pełne nagranie</span><span>Napisy karaoke w filmie</span></div><a class="button primary video-external" href="${videoUrl(s)}" target="_blank" rel="noopener noreferrer">${inPage?'Otwórz na YouTube':'Odtwórz na YouTube'} <span aria-hidden="true">↗</span><span class="sr-only"> — nowa karta</span></a><p class="dialog-info">Śpiewajcie razem z napisami w filmie.${inPage?' Odtwarzacz YouTube załaduje się po naciśnięciu przycisku. Jeśli nie działa, skorzystaj z odnośnika powyżej.':''}</p>`;
  const play=document.querySelector('.video-play');
  play?.addEventListener('click',()=>{
    if(!/^[A-Za-z0-9_-]{11}$/.test(s.videoId))return;
    const frame=document.createElement('iframe');
    frame.src=`https://www.youtube-nocookie.com/embed/${s.videoId}?autoplay=1&playsinline=1`;
    frame.title=s.title;
    frame.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    const stage=document.querySelector('.video-stage');stage.replaceChildren(frame);frame.focus();
  });
  dialog.showModal();document.querySelector('.dialog-close').focus();
});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.querySelector('.video-stage')?.replaceChildren();if(lastTrigger?.isConnected)lastTrigger.focus();});

const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}});
nav.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.focus();}});
