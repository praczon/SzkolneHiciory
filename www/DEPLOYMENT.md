# Uruchomienie strony i formularza

Docelowy adres potwierdzony przez użytkownika: https://szkolnehiciory.pl. Wdrożono na istniejący hosting Cloudflare Pages; DNS nie zmieniano. Wysyłka formularza korzysta z Cloudflare Email Service, bez Resend. Stan aktywacji opisano poniżej.

## Cloudflare Pages

- Repozytorium: praczon/SzkolneHiciory.
- Katalog projektu (root directory): `www`.
- Polecenie build: `npm run build:production`.
- Publiczny katalog wynikowy: `dist`.
- Zawartość `design/`, dokumentacja, testy, pliki środowiska oraz kod źródłowy funkcji nie są kopiowane do publicznego folderu. Cloudflare kompiluje funkcje osobno z `www/functions/`.
- Podglądy gałęzi powinny używać `npm run build`, które zachowuje noindex. Nie włączaj produkcyjnego indeksowania w podglądach.

`site.config.json` zawiera publiczną domenę. Produkcyjny build tworzy canonical, og:url, absolutny og:image, logo/url w Organization, sitemap.xml i robots.txt dla tego adresu. Wersja robocza pozostaje noindex. Nie jest to dowód wdrożenia ani zaindeksowania przez Google.

## Formularz — Cloudflare Email Service

Architektura: Pages `functions/api/contact.js` przekazuje oryginalny request przez binding `CONTACT_SERVICE` do prywatnego Workera `szkolne-hiciory-contact`. Worker nie ma publicznego workers.dev ani routes. W nim działają walidacja, Turnstile, limiter D1 i binding `EMAIL.send`. Adres odwiedzającego jest `replyTo`, nadawca i jedyny odbiorca są ustawieniami serwera. Wiadomości pozostają zwykłym tekstem.

### Stan 4 grudnia 2026

- Email Sending dla szkolnehiciory.pl: Enabled, DNS Configured (dodano rekordy cf-bounce, DKIM i DMARC; istniejących rekordów WWW nie zmieniano).
- Skrzynka odbiorcza konta marki: Verified. Wysyłka tylko do zweryfikowanych adresów, plan Free.
- Turnstile: utworzony widget „Szkolne Hiciory — kontakt”, Managed, hostname szkolnehiciory.pl; bez pre-clearance. Klucza sekretnego nie zapisano w repozytorium.
- D1: szkolne-hiciory-contact, 24fcfa08-2070-4641-8d75-f87f1fb70109, jurysdykcja eu. Tabela i indeks z migrations/0001_contact_rate_limits.sql utworzone przez konsolę.
- Backend: 21 testów całego projektu i kompilacja Wrangler dry-run poprawne.
- Backend wdrożono po zatwierdzeniu rozszerzonej autoryzacji Wrangler. Worker bez publicznych routes i workers.dev. Pages production ma binding CONTACT_SERVICE do szkolne-hiciory-contact. Zapisano serwerowo klucze Turnstile, CONTACT_FROM i CONTACT_TO. keep_vars=true zachowuje te ustawienia przy deployu.
- Opublikowano informację prywatności pod https://szkolnehiciory.pl/prywatnosc, z obojgiem administratorów i kontaktem marki. CONTACT_PRIVACY_URL zapisany w konfiguracji Workera wskazuje ten dokument. API zwraca available=true; w przeglądarce Turnstile uzyskał gotowość i przycisk wysyłki został odblokowany. Nie wysłano jeszcze rzeczywistego maila testowego.
- Usunięto imię z HTML, payloadu JS, walidacji i treści e-maila. Stare/nieznane dodatkowe pola są ignorowane przez backend. Pod formularzem i w stopce stały link do prywatności, również bez JS.

### Pozostała konfiguracja

1. Autoryzacja zapisu Workers jest już zatwierdzona. Nie tworzyć publicznego endpointu wysyłkowego. keep_vars=true chroni ustawienia zapisane przez panel przy kolejnych deployach.
2. Wdrożyć Worker z contact-worker/wrangler.jsonc. Skonfigurować wyłącznie na serwerze:

| Zmienna | Znaczenie |
| --- | --- |
| SITE_URL | https://szkolnehiciory.pl |
| TURNSTILE_SITE_KEY | publiczny klucz widgetu |
| TURNSTILE_SECRET_KEY | sekret Turnstile |
| CONTACT_FROM | własny nadawca z aktywowanej domeny |
| CONTACT_TO | zweryfikowana skrzynka odbiorcza marki |
| CONTACT_PRIVACY_URL | istniejąca informacja o danych na tej samej domenie |

3. Worker: binding EMAIL typu send_email oraz CONTACT_DB wskazujący powyższy D1 (są w konfiguracji). Pages: service binding CONTACT_SERVICE do szkolne-hiciory-contact, środowisko production. Pages nie obsługuje natywnego send_email, dlatego potrzebuje osobnego Workera.
4. Dokument źródłowy prywatnosc.html jest obowiązkową częścią buildu. Cloudflare serwuje go jako /prywatnosc (przekierowuje wariant .html). Build ustawia canonical i indeksowanie zgodnie z trybem oraz dodaje adres do sitemapy.
5. Zweryfikować działanie na domenie własnej. pages.dev pozostanie z formularzem niedostępnym, ponieważ backend wymaga dokładnego SITE_URL. Nie rozszerzać originów dla wygody testów.

Limit: trzy próby w stałym oknie 10 minut. D1 przechowuje tylko tymczasowy HMAC i licznik, bez surowego IP i treści. Stare wpisy są usuwane przy zgłoszeniach; bez ruchu pozostają do kolejnej próby lub czyszczenia operatora. Timeout wysyłki nie anuluje operacji po stronie bindingu, więc wynik jest niepewny: backend zwraca błąd i nie ponawia automatycznie.

GET /api/contact ujawnia tylko dostępność, publiczny klucz widgetu i URL informacji o danych. Bez pełnej konfiguracji formularz pozostaje wyłączony. POST sprawdza origin, format/rozmiar, pola, honeypot, limiter i Turnstile (hostname/action). Sukces wymaga messageId od Cloudflare, nie gwarantuje odczytania wiadomości.

## Sprawdzenie po podłączeniu

- Potwierdź HTTPS, przekierowanie wybranego wariantu www/apex oraz jeden canonical.
- Otwórz dokument prywatności; potwierdź poprawność danych operatora i opisu używanych usług.
- Wyślij własną wiadomość testową formularzem i sprawdź dostarczenie oraz Odpowiedz.
- Sprawdź Turnstile na realnej domenie i błędy: brak tokenu, zbyt długi tekst, limit prób.
- Potwierdź, że serwer nie udostępnia sekretów, dokumentacji i archiwów.
- Zweryfikuj nagłówki CSP/_headers na rzeczywistym Cloudflare. Odpowiedzi funkcji mają osobne nagłówki; `_headers` dotyczy plików statycznych.
- Sprawdź produkcyjny HTML: index/follow, canonical, og:image i sitemapę. Dopiero wtedy zgłoś sitemapę w Search Console i użyj inspekcji URL.

## Podgląd i testy bez wysyłania maili

```sh
npm test
npm run build
npm run preview
```

Podgląd pod http://127.0.0.1:8765 świadomie nie odczytuje sekretów i nie wysyła wiadomości. Testy API korzystają z SQLite w pamięci i atrap Cloudflare Email Service. Nie zastępują próby dostarczenia maila i Turnstile na produkcji.

Źródła: [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/), [walidacja Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Cloudflare Email Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/).

## Wdrożenie 2 grudnia 2026

Scalono do main i opublikowano commit 67f8c9fffbe9d2f3a0bbd63bc34e8bc6a3b51884 przez Wrangler (ręczne wdrożenie, bez automatycznego połączenia Git). Projekt: szkolne-hiciory. Adres: https://szkolne-hiciory.pages.dev/. Wersja: https://7bec1172.szkolne-hiciory.pages.dev/. Wysłano dist oraz skompilowane Pages Functions.

Potwierdzono HTTP 200, canonical i sitemap dla szkolnehiciory.pl, nagłówek CSP oraz API kontaktu available=false. W przeglądarce potwierdzono odtwarzanie jednym kliknięciem, usunięcie iframe po zamknięciu, menu mobilne i brak poziomego przewijania przy 390 px. Formularz pozostaje nieaktywny do konfiguracji usług. Domena własna i dostarczenie poczty nie zostały potwierdzone.

## Wdrożenie prywatności i formularza — 4 grudnia 2026

Scalono do main kod 6e10a30 i opublikowano Pages https://76ba9c65.szkolne-hiciory.pages.dev/ na istniejącej domenie. Worker szkolne-hiciory-contact ma wersję 8068b065-75e6-406a-a6b0-1901022a55cf. Wdrożenie strony i sprawdzenie dokumentu nastąpiły przed aktywacją Workera przez CONTACT_PRIVACY_URL.

Potwierdzono HTTP 200 na domenie, właściwy canonical /prywatnosc, CSP, dwa linki prywatności na stronie głównej, brak pola imienia, wpis w sitemapie, API available=true na domenie i false na pages.dev. Sprawdzono stronę prywatności przy szerokości 390 px i desktop, bez poziomego przewijania. Produkcyjny widget Turnstile zakończył weryfikację automatycznie; formularz uzyskał gotowość bez rozwiązywania CAPTCHA. Rzeczywista dostawa maila i Odpowiedz pozostają do sprawdzenia własną wiadomością testową.

### Obowiązki przy utrzymaniu informacji prywatności

- Piotr Raczoń i Anna Jurkiewicz-Raczoń są wskazani jako współadministratorzy ze wspólnym kontaktem szkolnehiciory@gmail.com; zapewnić wspólną obsługę praw i zabezpieczenie dostępu do skrzynki.
- Korespondencja wyłącznie do obsługi kontaktu, bez newslettera i marketingu. Usuwać ręcznie najpóźniej 12 miesięcy po zamknięciu sprawy; obejmuje to archiwum i kopie pozostające w skrzynce. Nie dodano automatycznego mechanizmu usuwania Gmail.
- Buy Me a Coffee opisano warunkowo jako planowaną zewnętrzną usługę (Publisherr Inc, płatności Stripe). Przed uruchomieniem profilu uaktualnić ten fragment i faktyczny link; nie dodano widżetu ani formularza płatności. Okresy przechowywania dokumentów wsparcia zależą od powstałych obowiązków prawnych.
- Przy zmianie usług, analityki, cookies, zasad kontaktu lub administratorów zaktualizować dokument i datę. Nie deklarować braku przekazywania danych do Google: miniatury są zewnętrzne, odtwarzacz youtube-nocookie włącza się po kliknięciu.

## SEO i kontakt domenowy — 4 grudnia 2026

Kod 91f40c9, wdrożenie https://5a46f0ed.szkolne-hiciory.pages.dev/. Poniższe informacje zastępują wcześniejszy stan miniaturek, kontaktu i testu poczty.

- /prywatnosc podaje kontakt@szkolnehiciory.pl. Email Routing Enabled, aktywna reguła aliasu do zweryfikowanego szkolnehiciory@gmail.com; dodane trzy MX domeny, DKIM cf2024-1 i SPF. Istniejące Email Sending i WWW zachowane. Alias nie jest osobną skrzynką; nie konfigurowano nowego aliasu wysyłania w Gmail.
- Użytkownik potwierdził odbiór wiadomości z formularza na Gmailu. To rzeczywista walidacja dostarczenia formularza; nie jest testem bezpośredniego maila na nowy alias.
- Bulk Redirects: lista szkolne_hiciory_canonical (10f9facdbb29400ea7c6933d94dc678a), reguła „Szkolne Hiciory — główna domena” (b487615c39174998aa797cd860a5d55b), Enabled. HTTPS www i szkolne-hiciory.pages.dev przekierowują 301 na https://szkolnehiciory.pl/. Zachowanie query, dopasowanie podścieżek i zachowanie ich sufiksów włączone. Bez middleware dla ruchu statycznego; HTTP już przekierowywało na HTTPS.
- Build zawiera 404.html: nieistniejące adresy zwracają prawdziwe 404. Strona błędu noindex, poza mapą. Mapa: /, /prywatnosc i obie /piosenki/..., własne canonical i index/follow na produkcji.
- Podstrony piosenek: iframe youtube-nocookie w początkowym HTML i VideoObject. Daty z oficjalnych watch pages: qEiEVDyPcsI — 2026-11-29T14:53:16-08:00, ySdRRowFhBw — 2026-11-29T14:51:42-08:00. Lokalne miniatury 480/768/1280. Główna nadal odtwarza jednym kliknięciem; nowe „O piosence” prowadzi do podstron. Prywatność opisuje oba sposoby wczytywania odtwarzacza oraz lokalne miniatury.
- Search Console sc-domain:szkolnehiciory.pl na koncie szkolnehiciory@gmail.com zweryfikowane przez TXT google-site-verification (nie usuwać). Mapa przesłana pomyślnie. Inspekcja głównej: wykryta, obecnie niezindeksowana. Google potwierdził przyjęcie prośby do priorytetowej kolejki indeksowania; nie oznacza to zakończonego indeksowania.

Weryfikacja: 21 testów poprawnych, produkcyjny build, poprawny JSON-LD filmów, podgląd desktop/390 px bez poziomego przewijania, działający modal i zamknięcie. Na żywo cztery HTTP 200, canonical, cztery URL-e sitemapy, API available=true, HTTP 404 dla losowego adresu i 301 ze ścieżką/query. Cloudflare automatycznie maskuje publiczne adresy e-mail w HTML, a przeglądarka poprawnie je odsłania.

PageSpeed mobile po zmianach: 89 wydajność, 100 dostępność, 100 dobre praktyki, 100 SEO; LCP 3,6 s, FCP 1,7 s, TBT 0 ms, CLS 0. Przed 86/96/100/100, LCP 4,0 s. Pojedynczy pomiar laboratoryjny, bez CrUX; nie uznano pełnego CWV ani pozycji Google za potwierdzone. Raport: https://pagespeed.web.dev/analysis/https-szkolnehiciory-pl/gha9yi0oaethmrxn7l82kc?form_factor=mobile. Możliwa dalsza kompresja obrazów.

## Teksty do druku — 6 grudnia 2026

Kod 8036fb8 wdrożony jako https://db075fc3.szkolne-hiciory.pages.dev/ na istniejącej domenie. Dodano dwa bezpłatne PDF-y w assets/lyrics i przyciski pobierania na podstronach obu utworów. Każdy plik ma 1 stronę A4, logo, pełne powtórzenia refrenów i QR do piosenki. Generator tools/build-lyrics-pdfs.py korzysta z tych samych tekstów HTML co strona. Zachowano rozwijanie i kopiowanie tekstu z ef03839.

Weryfikacja: 21 testów poprawnych, produkcyjny build, dokładna zgodność tekstów z finalnymi SRT, polskie znaki i render każdej strony. Przyciski sprawdzono w przeglądarce. Na domenie oba PDF-y zwracają HTTP 200, application/pdf, Content-Disposition attachment i nagłówek Link z canonical do właściwej podstrony. Sumy SHA-256 opublikowanych plików zgadzają się ze źródłowymi; oba linki są w opublikowanym HTML. Splot: odhaczono PDF-y, sekcje tekstów i pobierania; klipy promocyjne, kalendarz i osobne podkłady pozostają otwarte.


## Trzecia piosenka — 7 grudnia 2026

Kod e70a8a0, Cloudflare Pages https://bdbc0c86.szkolne-hiciory.pages.dev/. Dodano /piosenki/dla-kogo-swieci-ta-gwiazda, kartę na głównej, PDF A4 i trzy lokalne miniatury. Wdrożenie zawiera też równoległą zmianę kontaktu i przycisku BuyCoffee.to z a32c8a2.

YouTube cdr2WnxWaKg: oficjalny uploadDate/publishDate 2026-12-06T15:12:11-08:00 (7 grudnia 00:12:11 Europe/Warsaw), publiczny i playableInEmbed=true. Film odtwarza się w osadzeniu na domenie. Karta głównej otwiera właściwy modal; zamknięcie usuwa iframe. Na produkcji HTTP200, canonical, index/follow, VideoObject z rzeczywistą datą, PDF application/pdf attachment i zgodny SHA256. Mapa6URL, kontakt200 i API available=true. 25 testów i produkcyjny build poprawne. Nie publikowano postów w SM.

## Podgląd linku Facebooka — 9 grudnia 2026

Kod 6fe1d05 wdrożony jako https://19a45c8c.szkolne-hiciory.pages.dev/. Główna używa assets/social-preview-20261209.png w og:image i twitter:image. Nowa grafika 1200 × 630 na białym tle zachowuje obecne logo i Nunito oraz hasło „Piosenki na szkolne chwile.”, bez wewnętrznej nazwy „Muzyczna iskra”. Źródło SVG zapisano w design/muzyczna-iskra-v1/social/og-20261209.svg. Stary adres obrazu pozostaje dostępny dla wcześniejszych udostępnień.

Weryfikacja: 27 testów i build produkcyjny poprawne. Na https://szkolnehiciory.pl/ HTTP 200, zgodne og:image i twitter:image. Żądanie z User-Agent facebookexternalhit także otrzymuje HTTP 200 i nowy adres; nie jest to potwierdzenie odświeżenia pamięci Meta. Nowy PNG: image/png, 1200 × 630, SHA-256 cf054f33f2044b1c4d412db9f596886ba5de8b7f97c327b83ece30d255efcff0 zgodny ze źródłem. Stary PNG nadal HTTP 200 i niezmieniony. Eksport sprawdzono wizualnie.

Użytkownik opublikował już post powitalny na https://www.facebook.com/szkolnehiciory/. Nie tworzono duplikatu. Sharing Debugger → Scrape Again odświeża dane dla nowych udostępnień; istniejący post może wymagać „Refresh share attachment” w menu posta, jeśli opcja jest dostępna. Źródła Meta: https://developers.facebook.com/documentation/sharing/webmasters/faq i https://developers.facebook.com/documentation/sharing/webmasters/images. Nie potwierdzono aktualizacji konkretnego opublikowanego posta.
