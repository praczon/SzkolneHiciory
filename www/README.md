# Szkolne Hiciory — WWW

Prosta strona z czterema sekcjami: promocja kanału, dwie piosenki, O nas i Kontakt. Białe tło, lokalny Nunito i identyfikacja Muzyczna iskra. Domena potwierdzona przez użytkownika: https://szkolnehiciory.pl.

## Uruchomienie lokalne

W katalogu www, Node.js 22+:

```sh
npm test
npm run build
npm run preview
```

Podgląd: http://127.0.0.1:8765. Bez instalacji zależności. Podgląd nie wysyła maili i nie odczytuje sekretów. Plik index.html można otworzyć bezpośrednio, ale wtedy filmy otwierają się na YouTube, a formularz pozostaje nieaktywny.

## Produkcja

```sh
npm run build:production
```

Pliki do publikacji powstają w dist. Build wykorzystuje domenę z site.config.json (lub jawne SITE_URL), dodaje canonical, absolutny og:image, dane Organization, sitemapę i index/follow. Zwykły build pozostaje noindex. Przygotowanie plików nie zmienia DNS i nie publikuje strony. Szczegóły: DEPLOYMENT.md.

## Piosenki i odtwarzanie

Źródłem katalogu są statyczne artykuły w index.html. Każda karta ma prawdziwy href do YouTube i metadane data-song/data-video/data-label. app.js odczytuje je z HTML. Miniatura, tytuł i podpis tworzą jeden link — klik lub Enter od razu uruchamia film w oknie. Zamknięcie zatrzymuje odtwarzanie i przywraca fokus. Bez JS i w file:// pozostaje odnośnik YouTube. Brak automatycznej synchronizacji repertuaru.

- https://www.youtube.com/watch?v=qEiEVDyPcsI — Zostaw nam po prostu czas.
- https://www.youtube.com/watch?v=ySdRRowFhBw — Mikołaju, wskakuj w sanie!

Miniatury są pobierane z YouTube. Odtwarzacz youtube-nocookie pojawia się dopiero po kliknięciu. Napisy karaoke są dostępne w obu filmach. Nie dodano niepotwierdzonych grup wieku, plików tekstowych i osobnych podkładów.

## Formularz

Kontakt zastąpiony formularzem. Adres odbiorcy nie jest w bieżącym HTML, JSON-LD ani JS. Obsługa Cloudflare Pages Functions i Resend: functions/api/contact.js. Walidacja, honeypot, kontrola origin, serwerowy Turnstile (hostname/action) i atomiczny limiter w D1. Bez konfiguracji formularz pokazuje niedostępność, a API odmawia wysyłki. Użytkownik nie ma jeszcze usługi wysyłkowej — nie wykonano prawdziwego testu dostarczenia. Zmienne i kroki opisano w DEPLOYMENT.md i .env.example. Nie zapisuj sekretów w Git ani w czacie.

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
