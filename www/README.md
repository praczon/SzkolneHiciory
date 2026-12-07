# Szkolne Hiciory — WWW

Strona promuje kanał YouTube i udostępnia piosenki na szkolne chwile. Kontakt jest dostępny pod adresem /kontakt. Białe tło, lokalny Nunito i identyfikacja Muzyczna iskra. Domena potwierdzona przez użytkownika: https://szkolnehiciory.pl.

## Uruchomienie lokalne

W katalogu www, Node.js 22+:

```sh
npm test
npm run build
npm run preview
```

Podgląd: http://127.0.0.1:8765. Bez instalacji zależności. Podgląd nie wysyła maili i nie odczytuje sekretów. Podgląd przez serwer pozwala przechodzić między podstronami.

## Produkcja

```sh
npm run build:production
```

Pliki do publikacji powstają w dist. Build wykorzystuje domenę z site.config.json (lub jawne SITE_URL), dodaje canonical, absolutny og:image, dane Organization, sitemapę i index/follow. Zwykły build pozostaje noindex. Przygotowanie plików nie zmienia DNS i nie publikuje strony. Szczegóły: DEPLOYMENT.md.

## Piosenki i odtwarzanie

Katalog piosenek jest zapisany w index.html. Okładka oraz link „Posłuchaj” otwierają odtwarzacz na stronie /piosenki/<slug>. Link „Tekst” otwiera zakładkę na tej samej stronie. Odtwarzacz działa podczas przełączania zakładek „Opis” i „Tekst”. Zakładka „Tekst” zawiera kopiowanie i PDF.

Generator PDF i strony piosenek korzystają z tych samych strof w piosenki/. Build dodaje przekierowania ze starszych adresów /teksty/<slug> do /piosenki/<slug>#tekst.


## Formularz

Kontakt zastąpiony formularzem. Pages functions/api/contact.js przekazuje request do prywatnego Workera contact-worker/ przez CONTACT_SERVICE. Wysyłka: Cloudflare Email Service, bez Resend. Walidacja, honeypot, kontrola origin, Turnstile i atomiczny limiter D1. Bez konfiguracji formularz pozostaje niedostępny. Nie wykonano jeszcze rzeczywistego testu dostarczenia. Stan aktywacji i wymagane ustawienia: DEPLOYMENT.md oraz .env.example. Nie zapisuj sekretów w Git ani w czacie.

## Zasoby i dokumentacja

- assets/ — publiczne zasoby strony, lokalny Nunito i licencja OFL.
- design/muzyczna-iskra-v1/ — pakiet marki; design/archive/ — poprzednie wersje.
- tools/prepare_assets.py — odtworzenie zasobów marki.
- tools/build-site.mjs — czysty publiczny build bez dokumentacji, archiwów i sekretów.
- tests/ — testy backendu formularza i builda, bez wysyłania prawdziwych wiadomości.
- SEO_REVIEW.md — aktualny przegląd i granice weryfikacji.
- DEPLOYMENT.md — uruchomienie hostingu i formularza.
- verification.md — wykonane sprawdzenia; PROJECT.md — kontekst projektu.

Nie dodano analityki, CMS ani kont. Nie sprawdzono produkcyjnego DNS/HTTPS, nagłówków, Search Console, Safari i fizycznego telefonu. Szczegóły ograniczeń w raporcie SEO.
