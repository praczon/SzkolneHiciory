# Szkolne Hiciory — WWW

Repo: https://github.com/praczon/SzkolneHiciory.git. Katalog Git F:/CODEX/REPOS/SzkolneHiciory, strona w www/. Domena potwierdzona 2 grudnia 2026: https://szkolnehiciory.pl. Hosting https://szkolne-hiciory.pages.dev/. Domena własna i www działają z HTTPS; obecny stan wdrożenia w DEPLOYMENT.md.

Splot prywatny: projekt „2. Strona WWW”, ID c660dff9-5479-4759-9961-8629928eb933, workspace private_8192b027-0da3-4f4d-b4c5-c0b8a1ee872c. Statusów nie aktualizowano automatycznie.

## Zatwierdzony wygląd

Muzyczna iskra: śliwka #533A71, brzoskwinia #FFB38A, szałwia #A8C6B0, białe tło. Nunito lokalnie. Cztery sekcje — powitanie promujące YouTube, dwie piosenki, O nas, Kontakt. Krótkie menu i stale widoczny YouTube. Mały motyw iskry zamiast zeszytu; na telefonie dekoracja ukryta. Bez wyszukiwarki, filtrów i kalendarza. Baner kanału: sam znak i nazwa, bez małego podpisu. Pakiet design/muzyczna-iskra-v1; poprzednie warianty archiwalne.

## Stan 2 grudnia 2026

Dwa prawdziwe utwory qEiEVDyPcsI i ySdRRowFhBw, z napisami karaoke. Karty są statyczne w HTML z rzeczywistymi href; app.js jedynie dodaje natychmiastowe odtwarzanie po kliknięciu, Escape, zatrzymywanie i powrót fokusu. Repertuar aktualizowany ręcznie. Bez niepotwierdzonych uploadDate, statystyk i VideoObject.

Kontakt (4 grudnia 2026): Cloudflare Email Service przez prywatny Worker i service binding Pages; bez Resend. Email Sending Enabled, odbiorca Verified, Turnstile działa, D1 z tabelą gotowy (UE). Opublikowano /prywatnosc z danymi Piotra Raczonia i Anny Jurkiewicz-Raczoń oraz kontaktem szkolnehiciory@gmail.com. Formularz zbiera tylko e-mail, temat i wiadomość, bez imienia. CONTACT_PRIVACY_URL ustawiono na działający dokument; produkcyjny formularz aktywny (API i gotowość Turnstile potwierdzone w przeglądarce). Nie wykonano jeszcze rzeczywistego testu dostarczenia poczty. Polityka przewiduje ręczne usuwanie korespondencji do 12 miesięcy po zamknięciu sprawy; BMC opisany jako planowany, bez aktywnego profilu/linku. Stan w DEPLOYMENT.md. Sekrety wyłącznie w Cloudflare.

Build: npm run build — noindex preview; npm run build:production — adresy SEO i sitemap.xml dla szkolnehiciory.pl, pliki w dist. Publiczny build nie zawiera design, dokumentacji, sekretów i źródeł funkcji. Hosting: Cloudflare Pages, projekt szkolne-hiciory; ręczny deploy przez Wrangler z www/, output dist, funkcje z www/functions/. Wdrożono commit 67f8c9f na main (2 grudnia 2026), z index/follow i canonical domeny własnej. Szczegóły: DEPLOYMENT.md.

## Punkty wejścia

README.md — uruchomienie i funkcje; SEO_REVIEW.md — przegląd; DEPLOYMENT.md — niezbędna konfiguracja; verification.md — dowody testów. tests/ — 20 testów, realne SQLite i atrapy dostawców, bez prawdziwych maili. Kolejny krok: hosting i usługa wysyłkowa, konfiguracja domeny, test produkcyjny formularza i Search Console.
