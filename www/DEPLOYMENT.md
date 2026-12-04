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
- Nowy backend: 20 testów całego projektu i kompilacja Wrangler dry-run poprawne.
- Backend wdrożono po zatwierdzeniu rozszerzonej autoryzacji Wrangler. Worker bez publicznych routes i workers.dev. Pages production ma binding CONTACT_SERVICE do szkolne-hiciory-contact. Zapisano serwerowo klucze Turnstile, CONTACT_FROM i CONTACT_TO. CONTACT_PRIVACY_URL pozostaje nieustawiony: formularz celowo wyłączony do przygotowania informacji o danych.
- Brakuje danych administratora do rzeczywistej informacji o prywatności. Nie publikować fikcyjnych danych ani nie włączać formularza z nieistniejącym dokumentem.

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
4. Opublikować rzeczywiste prywatnosc.html, następnie zbudować i wdrożyć Pages ponownie z www/. Build kopiuje dokument, jeśli istnieje.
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
