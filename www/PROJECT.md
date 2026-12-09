# Szkolne Hiciory — WWW

Repo: https://github.com/praczon/SzkolneHiciory.git. Główny checkout F:/CODEX/REPOS/SzkolneHiciory, strona w www/. Domena https://szkolnehiciory.pl. Hosting Cloudflare Pages szkolne-hiciory, ręczny deploy przez Wrangler z www/, output dist, funkcje z www/functions/.

Splot prywatny: projekt „2. Strona WWW”, ID c660dff9-5479-4759-9961-8629928eb933, workspace private_8192b027-0da3-4f4d-b4c5-c0b8a1ee872c. Statusy i checklisty odświeżono 6 grudnia 2026. PDF-y oraz sekcje tekstów i pobierania odhaczone; krótkie materiały promocyjne są następną częścią zadania w projekcie 3. Kalendarz i osobne podkłady pozostają otwarte.

## Zatwierdzony wygląd

Muzyczna iskra: śliwka #533A71, brzoskwinia #FFB38A, szałwia #A8C6B0, białe tło. Nunito lokalnie. Trzy sekcje głównej: powitanie promujące YouTube, piosenki i O nas. Formularz ma własną podstronę /kontakt dostępną z menu i stopki. Stare odnośniki /#kontakt otwierają nowy adres. Krótkie menu i stale widoczny YouTube. Na telefonie dekoracja ukryta. Bez wyszukiwarki, filtrów i kalendarza. Pakiet design/muzyczna-iskra-v1, poprzednie warianty archiwalne.

## Nagrania i teksty

Każda piosenka ma jedną stronę pod /piosenki/<slug>. Okładka i „Posłuchaj” prowadzą do odtwarzacza, a „Tekst” otwiera zakładkę z kopiowaniem i PDF-em. Nagranie działa podczas przełączania zakładek „Opis” i „Tekst”. Stare adresy /teksty/<slug> przekierowują do /piosenki/<slug>#tekst. Na kartach „Posłuchaj” i „Tekst” mieszczą się w jednym rzędzie. Przyciski YouTube korzystają ze wspólnej ikony, a przyciski wsparcia mają filiżankę i brzoskwiniowe tło. Nagłówek używa „Wesprzyj nas”.

## Stan 4 grudnia 2026

Kod 91f40c9 wdrożony jako 5a46f0ed. Strona główna, /prywatnosc oraz /piosenki/zostaw-nam-po-prostu-czas i /piosenki/mikolaju-wskakuj-w-sanie działają na produkcji. Wszystkie cztery adresy w sitemapie, własne canonical, index/follow. Własny 404. www i główny pages.dev przekierowane 301 przez account Bulk Redirects, ze ścieżką i query.

Dwa prawdziwe utwory qEiEVDyPcsI i ySdRRowFhBw z karaoke. Główna nadal odtwarza jednym kliknięciem w modalu. Linki „Tekst piosenki” otwierają rozwijany tekst na podstronach z nagraniem. Przycisk „Kopiuj tekst” kopiuje wersy i odstępy między strofami. Pełne teksty przepisano z finalnych „Napisy opcjonalne.srt” dla obu utworów z paczek YouTube - ready, z zachowaniem kolejności i powtórzeń. Daty uploadDate w VideoObject zweryfikowane w oficjalnym HTML YouTube. Lokalne miniatury 480/768/1280, srcset/sizes; pierwsza eager/high.

Publiczny kontakt w /prywatnosc: kontakt@szkolnehiciory.pl. Email Routing Enabled, aktywna reguła aliasu do zweryfikowanej skrzynki szkolnehiciory@gmail.com, rekordy MX/SPF/DKIM aktywne. Alias nie jest osobną skrzynką. Nie konfigurowano aliasu wysyłania w Gmail. E2E odbioru bezpośrednio na alias nie sprawdzano.

Formularz: prywatny Worker szkolne-hiciory-contact, binding CONTACT_SERVICE w Pages, Cloudflare Email Sending, Turnstile i D1 UE. Bez Resend. Sekrety tylko w Cloudflare. Pola e-mail, temat, wiadomość, bez imienia. CONTACT_PRIVACY_URL ustawiony. Użytkownik potwierdził rzeczywiste dostarczenie wiadomości z formularza do Gmaila 4 grudnia 2026. Prywatność: Piotr Raczoń i Anna Jurkiewicz-Raczoń, korespondencja bez marketingu, ręczne usuwanie do 12 miesięcy po zamknięciu sprawy. Wsparcie przez BuyCoffee.to. „Wesprzyj” z filiżanką BuyCoffee.to w nagłówkach głównej i podstron utworów oraz „Postaw nam kawę” w sekcji O nas i stopkach otwierają https://buycoffee.to/szkolne-hiciory. Wpłaty odbywają się na profilu. Opis w /prywatnosc#wsparcie.

Search Console: sc-domain:szkolnehiciory.pl, konto marki szkolnehiciory@gmail.com, własność zweryfikowana przez rekord TXT (nie usuwać google-site-verification w DNS). Mapa przesłana pomyślnie, prośba o indeksowanie głównej przyjęta. Inspekcja: wykryta, obecnie niezindeksowana. Nie potwierdzono jeszcze zakończonego indeksowania ani wyników rozszerzonych.

PageSpeed mobile po zmianach: 89 wydajność / 100 dostępność / 100 dobre praktyki / 100 SEO, LCP 3,6 s; poprzednio 86/96/100/100 i LCP 4,0 s. Brak danych CrUX. Raport i ograniczenia w SEO_REVIEW.md.

## Teksty PDF — 6 grudnia 2026

Kod 8036fb8 opublikowany jako Cloudflare Pages db075fc3. Na obu podstronach działa „Pobierz tekst PDF”. Potwierdzono HTTP 200, application/pdf, Content-Disposition attachment i zgodność SHA-256 z plikami źródłowymi. Każdy PDF ma 1 stronę A4, kompletny tekst zgodny z finalnymi SRT, poprawne polskie znaki i sprawdzony render. 21 testów i produkcyjny build poprawne. Zachowano rozwijany tekst i kopiowanie dodane w ef03839.

## Premiera „Dla kogo świeci ta gwiazda?” — 7 grudnia 2026

Film https://www.youtube.com/watch?v=cdr2WnxWaKg jest publiczny i pozwala na osadzanie. Oficjalne uploadDate/publishDate: 2026-12-06T15:12:11-08:00, czyli 7 grudnia 00:12:11 w Polsce. Źródło lokalne Gwiazda-v2: 193,2 s, Full HD, karaoke. Paczka YouTube - ready/Dla kogo świeci ta gwiazda zawiera film, miniaturę, napisy, tytuł, opis, tagi, tekst, PDF, instrukcję i gotowy post z linkiem.

Kod e70a8a0 wdrożony jako Cloudflare Pages bdbc0c86. Działa /piosenki/dla-kogo-swieci-ta-gwiazda oraz trzecia karta na głównej. Podstrona ma odtwarzacz youtube-nocookie, pełne 36 wersów z kopiowaniem, PDF A4, opis i lokalne miniatury 480/768/1280. Nagłówek i kontakt dopasowane do równoległej zmiany a32c8a2: filiżanka „Wesprzyj” i /kontakt. Mapa zawiera 6 adresów: główna, kontakt, prywatność i trzy piosenki.

Potwierdzono na domenie HTTP 200, canonical, index/follow, rzeczywistą datę VideoObject, zgodny SHA-256 PDF i Content-Disposition attachment. W przeglądarce film odtwarza się na podstronie (readyState4, czas postępuje, długość193,241s); karta otwiera właściwy film w modalu, a zamknięcie usuwa iframe. API kontaktu available=true. 25 testów poprawnych po scaleniu i produkcyjny build.

Szkice w drafts i jednorazowy aktywator pozostały jako źródła, poza publikowanym buildem. Podstrona jest już aktywowana z prawdziwym ID i datą; nie powtarzać przygotowania premiery. Regeneracja PDF: python tools/build-lyrics-pdfs.py --song dla-kogo-swieci-ta-gwiazda. Publikacja postów w social mediach pozostaje osobnym etapem promocji.

## Wspólny stół — 8 grudnia 2026

Jedna podstrona /piosenki/wspolny-stol zawiera dwa nagrania z karaoke. Wersja rapowa 7ihpzm9Gkpo ma datę przesłania 2026-12-08T09:12:33-08:00 na YouTube. Nagranie z wokalem dziecięcym g4B6O2_qK6o ma datę 2026-12-08T09:18:59-08:00. Karta przedstawia wersję rapową i prowadzi do tego wykonania. Oba nagrania korzystają ze wspólnej zakładki „Tekst” z 46 wersami, kopiowaniem i arkuszem PDF na jednej stronie A4. Podstronę aktywuje tools/activate-wspolny-stol.mjs z danymi obu filmów.

## Podgląd linku — 9 grudnia 2026

Główna używa assets/social-preview-20261209.png (1200 × 630) w og:image i twitter:image. Nowa kompozycja na białym tle korzysta z istniejącego logo i Nunito oraz hasła „Piosenki na szkolne chwile.”. Źródło wektorowe: design/muzyczna-iskra-v1/social/og-20261209.svg. Stary assets/social-preview.png pozostaje dostępny dla wcześniej zapisanych udostępnień. Zmiana URL obrazu pomaga pobrać świeży podgląd; już opublikowany post na Facebooku może wymagać odświeżenia załącznika w menu posta, oprócz ponownego pobrania w Sharing Debugger.

## Narzędzia

Katalog assets/lyrics/ zawiera arkusze dla wszystkich piosenek. Każdy ma jedną stronę A4, logo, pełne powtórzenia i QR do podstrony z nagraniem. Przyciski pobierania są w zakładce „Tekst”. Generator tools/build-lyrics-pdfs.py czyta .song-lyric-part z katalogu piosenki/. Wymaga Python, reportlab i fonttools tylko przy regeneracji; normalny build publikuje zapisane PDF-y. Po zmianie tekstów zregenerować PDF-y i sprawdzić render/zgodność tekstu.

README.md — uruchomienie; SEO_REVIEW.md — aktualny przegląd; DEPLOYMENT.md — konfiguracja i historia; verification.md — wcześniejsze dowody. npm test — testy buildu, aktywacji utworów i formularza. npm run build — noindex preview; npm run build:production — produkcja. Build publikuje wyłącznie runtime, bez dokumentacji, sekretów i źródeł funkcji. Google przetwarza dane nowej właściwości.
