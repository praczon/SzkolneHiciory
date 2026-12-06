# Szkolne Hiciory — WWW

Repo: https://github.com/praczon/SzkolneHiciory.git. Główny checkout F:/CODEX/REPOS/SzkolneHiciory, strona w www/. Domena https://szkolnehiciory.pl. Hosting Cloudflare Pages szkolne-hiciory, ręczny deploy przez Wrangler z www/, output dist, funkcje z www/functions/.

Splot prywatny: projekt „2. Strona WWW”, ID c660dff9-5479-4759-9961-8629928eb933, workspace private_8192b027-0da3-4f4d-b4c5-c0b8a1ee872c. Statusy i checklisty odświeżono 6 grudnia 2026. PDF-y oraz sekcje tekstów i pobierania odhaczone; krótkie materiały promocyjne są następną częścią zadania w projekcie 3. Kalendarz i osobne podkłady pozostają otwarte.

## Zatwierdzony wygląd

Muzyczna iskra: śliwka #533A71, brzoskwinia #FFB38A, szałwia #A8C6B0, białe tło. Nunito lokalnie. Trzy sekcje głównej: powitanie promujące YouTube, piosenki i O nas. Formularz ma własną podstronę /kontakt dostępną z menu i stopki. Stare odnośniki /#kontakt otwierają nowy adres. Krótkie menu i stale widoczny YouTube. Na telefonie dekoracja ukryta. Bez wyszukiwarki, filtrów i kalendarza. Pakiet design/muzyczna-iskra-v1, poprzednie warianty archiwalne.

## Stan 4 grudnia 2026

Kod 91f40c9 wdrożony jako 5a46f0ed. Strona główna, /prywatnosc oraz /piosenki/zostaw-nam-po-prostu-czas i /piosenki/mikolaju-wskakuj-w-sanie działają na produkcji. Wszystkie cztery adresy w sitemapie, własne canonical, index/follow. Własny 404. www i główny pages.dev przekierowane 301 przez account Bulk Redirects, ze ścieżką i query.

Dwa prawdziwe utwory qEiEVDyPcsI i ySdRRowFhBw z karaoke. Główna nadal odtwarza jednym kliknięciem w modalu. Linki „Tekst piosenki” otwierają rozwijany tekst na podstronach z nagraniem. Przycisk „Kopiuj tekst” kopiuje wersy i odstępy między strofami. Pełne teksty przepisano z finalnych „Napisy opcjonalne.srt” dla obu utworów z paczek YouTube - ready, z zachowaniem kolejności i powtórzeń. Daty uploadDate w VideoObject zweryfikowane w oficjalnym HTML YouTube. Lokalne miniatury 480/768/1280, srcset/sizes; pierwsza eager/high.

Publiczny kontakt w /prywatnosc: kontakt@szkolnehiciory.pl. Email Routing Enabled, aktywna reguła aliasu do zweryfikowanej skrzynki szkolnehiciory@gmail.com, rekordy MX/SPF/DKIM aktywne. Alias nie jest osobną skrzynką. Nie konfigurowano aliasu wysyłania w Gmail. E2E odbioru bezpośrednio na alias nie sprawdzano.

Formularz: prywatny Worker szkolne-hiciory-contact, binding CONTACT_SERVICE w Pages, Cloudflare Email Sending, Turnstile i D1 UE. Bez Resend. Sekrety tylko w Cloudflare. Pola e-mail, temat, wiadomość, bez imienia. CONTACT_PRIVACY_URL ustawiony. Użytkownik potwierdził rzeczywiste dostarczenie wiadomości z formularza do Gmaila 4 grudnia 2026. Prywatność: Piotr Raczoń i Anna Jurkiewicz-Raczoń, korespondencja bez marketingu, ręczne usuwanie do 12 miesięcy po zamknięciu sprawy. Wsparcie przez BuyCoffee.to. „Wesprzyj” z filiżanką BuyCoffee.to w nagłówkach głównej i podstron utworów oraz „Postaw nam kawę” w sekcji O nas i stopkach otwierają https://buycoffee.to/szkolne-hiciory. Wpłaty odbywają się na profilu. Opis w /prywatnosc#wsparcie.

Search Console: sc-domain:szkolnehiciory.pl, konto marki szkolnehiciory@gmail.com, własność zweryfikowana przez rekord TXT (nie usuwać google-site-verification w DNS). Mapa przesłana pomyślnie, prośba o indeksowanie głównej przyjęta. Inspekcja: wykryta, obecnie niezindeksowana. Nie potwierdzono jeszcze zakończonego indeksowania ani wyników rozszerzonych.

PageSpeed mobile po zmianach: 89 wydajność / 100 dostępność / 100 dobre praktyki / 100 SEO, LCP 3,6 s; poprzednio 86/96/100/100 i LCP 4,0 s. Brak danych CrUX. Raport i ograniczenia w SEO_REVIEW.md.

## Teksty PDF — 6 grudnia 2026

Kod 8036fb8 opublikowany jako Cloudflare Pages db075fc3. Na obu podstronach działa „Pobierz tekst PDF”. Potwierdzono HTTP 200, application/pdf, Content-Disposition attachment i zgodność SHA-256 z plikami źródłowymi. Każdy PDF ma 1 stronę A4, kompletny tekst zgodny z finalnymi SRT, poprawne polskie znaki i sprawdzony render. 21 testów i produkcyjny build poprawne. Zachowano rozwijany tekst i kopiowanie dodane w ef03839.

## Punkty wejścia i polecenia

Teksty PDF: assets/lyrics/zostaw-nam-po-prostu-czas-tekst.pdf oraz mikolaju-wskakuj-w-sanie-tekst.pdf. Każdy ma jedną stronę A4, logo, pełne powtórzenia i QR do podstrony z nagraniem. Przyciski pobierania na obu podstronach, obok YouTube. Generator tools/build-lyrics-pdfs.py czyta te same .song-lyric-part co strona. Wymaga Python, reportlab i fonttools tylko przy regeneracji; normalny build publikuje zapisane PDF-y. Po zmianie tekstów zregenerować PDF-y i sprawdzić render/zgodność tekstu.

README.md — uruchomienie; SEO_REVIEW.md — aktualny przegląd; DEPLOYMENT.md — konfiguracja i historia; verification.md — wcześniejsze dowody. npm test — 21 testów (SQLite i atrapy maili). npm run build — noindex preview; npm run build:production — produkcja. Build publikuje wyłącznie runtime, bez dokumentacji, sekretów i źródeł funkcji. Google przetwarza dane nowej właściwości.
