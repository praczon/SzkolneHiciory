'use strict';

const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const contactSubmit = document.querySelector('#contact-submit');
let token = '';
let widgetId;
let configured = false;
let sending = false;

function setStatus(text, error = false) {
  contactStatus.textContent = text;
  contactStatus.classList.toggle('is-error', error);
}
function updateButton() { contactSubmit.disabled = !configured || !token || sending; }

contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!configured || !token || sending || !contactForm.reportValidity()) return;
  sending = true; updateButton();
  contactSubmit.textContent = 'Wysyłanie…';
  setStatus('Przekazujemy wiadomość do wysyłki…');
  const fields = new FormData(contactForm);
  try {
    const response = await fetch('/api/contact', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: fields.get('email'),
        subject: fields.get('subject'), message: fields.get('message'), website: fields.get('website'), token }),
      signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error(result.message || 'Nie udało się wysłać wiadomości. Spróbuj później.');
    contactForm.reset();
    setStatus('Wiadomość została przekazana do wysyłki. Dziękujemy!');
  } catch (error) {
    setStatus(error.name === 'TimeoutError' ? 'Nie udało się potwierdzić wysyłki. Spróbuj ponownie później.' : error.message, true);
  } finally {
    sending = false; token = ''; contactSubmit.textContent = 'Wyślij wiadomość';
    if (widgetId !== undefined && window.turnstile) window.turnstile.reset(widgetId);
    updateButton();
  }
});

async function initializeContact() {
  if (!['https:', 'http:'].includes(location.protocol)) {
    setStatus('Wysyłka będzie dostępna po uruchomieniu strony.'); return;
  }
  setStatus('Sprawdzam dostępność formularza…');
  try {
    const response = await fetch('/api/contact', { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('unavailable');
    const config = await response.json();
    if (!config.available || !config.siteKey || !config.privacyUrl) throw new Error('unavailable');
    const privacy = new URL(config.privacyUrl, location.href);
    if (privacy.origin !== location.origin || privacy.protocol !== 'https:') throw new Error('unavailable');
    const privacyLink = document.querySelector('#contact-privacy');
    privacyLink.href = privacy.href; privacyLink.hidden = false;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onerror = () => { configured = false; updateButton(); setStatus('Nie udało się załadować zabezpieczenia formularza. Odśwież stronę i spróbuj ponownie.', true); };
    script.onload = () => {
      if (!window.turnstile) return script.onerror();
      const challengeWidth = document.querySelector('#contact-challenge').clientWidth;
      configured = true;
      widgetId = window.turnstile.render('#contact-challenge', {
        sitekey: config.siteKey, action: 'contact', theme: 'light', size: challengeWidth < 300 ? 'compact' : 'flexible',
        callback: value => { token = value; updateButton(); if (!sending) setStatus('Formularz jest gotowy. Napisz do nas.'); },
        'expired-callback': () => { token = ''; updateButton(); setStatus('Potwierdź ponownie zabezpieczenie antyspamowe.'); },
        'error-callback': () => { token = ''; updateButton(); setStatus('Nie udało się potwierdzić zabezpieczenia. Spróbuj ponownie.', true); },
      });
      setStatus('Potwierdź zabezpieczenie antyspamowe, aby wysłać wiadomość.');
    };
    document.head.append(script);
  } catch { setStatus('Formularz czeka na uruchomienie. Zapraszamy wkrótce.'); }
}
initializeContact();
