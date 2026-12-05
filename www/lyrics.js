const lyrics = document.querySelector('details.song-lyrics');
const copyButton = lyrics.querySelector('[data-copy-lyrics]');
const copyStatus = lyrics.querySelector('[data-copy-status]');
const copyFallback = lyrics.querySelector('[data-copy-fallback]');
const copyField = copyFallback.querySelector('textarea');

function openLinkedLyrics() {
  if (location.hash === '#tekst') lyrics.open = true;
}

openLinkedLyrics();
window.addEventListener('hashchange', openLinkedLyrics);
document.querySelector('.song-lyrics-jump').addEventListener('click', () => {
  lyrics.open = true;
});

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  const paragraphs = lyrics.querySelectorAll('.song-lyric-part p');
  const text = Array.from(paragraphs, paragraph => paragraph.innerText.trim()).join('\n\n');
  copyStatus.textContent = '';

  try {
    await navigator.clipboard.writeText(text);
    copyFallback.hidden = true;
    copyStatus.textContent = 'Tekst skopiowany.';
  } catch {
    copyField.value = text;
    copyFallback.hidden = false;
    copyField.focus();
    copyField.select();
    copyStatus.textContent = 'Tekst zaznaczony. Wybierz „Kopiuj” w menu urządzenia.';
  }
});
