# Uruchomienie strony i formularza

Docelowy adres potwierdzony przez użytkownika: https://szkolnehiciory.pl. Wdrożono na istniejący hosting Cloudflare Pages; DNS nie zmieniano. Użytkownik nie ma jeszcze usługi wysyłkowej. Kod jest przygotowany pod Resend.

## Cloudflare Pages

- Repozytorium: praczon/SzkolneHiciory.
- Katalog projektu (root directory): `www`.
- Polecenie build: `npm run build:production`.
- Publiczny katalog wynikowy: `dist`.
- Zawartość `design/`, dokumentacja, testy, pliki środowiska oraz kod źródłowy funkcji nie są kopiowane do publicznego folderu. Cloudflare kompiluje funkcje osobno z `www/functions/`.
- Podglądy gałęzi powinny używać `npm run build`, które zachowuje noindex. Nie włączaj produkcyjnego indeksowania w podglądach.

`site.config.json` zawiera publiczną domenę. Produkcyjny build tworzy canonical, og:url, absolutny og:image, logo/url w Organization, sitemap.xml i robots.txt dla tego adresu. Wersja robocza pozostaje noindex. Nie jest to dowód wdrożenia ani zaindeksowania przez Google.

## Formularz — konfiguracja wymagana przed aktywacją

1. Załóż usługę Resend i zweryfikuj własną domenę nadawczą. Nie używaj adresu odwiedzającego jako `from`; trafia on do `reply_to`.
2. Utwórz Turnstile dla `szkolnehiciory.pl`. Po stronie klienta używany jest publiczny sitekey, action `contact`. Sekret jest wyłącznie w zmiennych Cloudflare.
3. Utwórz D1, wykonaj `migrations/0001_contact_rate_limits.sql` i przypnij bazę jako `CONTACT_DB` do Pages Functions. To limiter prób: 3 próby w stałym oknie 10 minut. Baza nie przechowuje wiadomości, imienia, e-maila ani surowego IP; przechowuje tymczasowy klucz HMAC i licznik. Stare wpisy są usuwane przy zgłoszeniach; przy braku ruchu ostatnie wpisy pozostają do kolejnego zgłoszenia lub ręcznego/scheduled czyszczenia.
4. Przygotuj rzeczywistą informację o przetwarzaniu danych z danymi operatora. Dodaj plik `www/prywatnosc.html` lub udostępnij dokument na tej samej domenie. Build kopiuje `prywatnosc.html`, jeśli istnieje. Nie wygenerowano fikcyjnych danych administratora ani zapewnienia zgodności prawnej.
5. Ustaw zmienne produkcyjne (szablon `.env.example`):

| Zmienna | Wartość / przeznaczenie |
| --- | --- |
| `SITE_URL` | `https://szkolnehiciory.pl` |
| `TURNSTILE_SITE_KEY` | publiczny klucz widgetu |
| `TURNSTILE_SECRET_KEY` | sekret, wyłącznie po stronie serwera |
| `RESEND_API_KEY` | sekret usługi wysyłkowej |
| `CONTACT_FROM` | nadawca z domeny zweryfikowanej w Resend |
| `CONTACT_TO` | docelowa skrzynka, niewysyłana do przeglądarki |
| `CONTACT_PRIVACY_URL` | rzeczywisty adres dokumentu na tej samej domenie |

Nie zapisuj kluczy w repozytorium, kodzie HTML, plikach publicznych ani w czacie. Po zmianie bindingów/zmiennych wykonaj ponowne wdrożenie.

`GET /api/contact` ujawnia jedynie dostępność formularza, publiczny sitekey i adres informacji o danych. Brak któregokolwiek ustawienia wyłącza wysyłkę. `POST` sprawdza origin, format i rozmiar, pola, honeypot, limiter i Turnstile (success + hostname + action). Dopiero wtedy zleca wysyłkę. Sukces znaczy przyjęcie przez API dostawcy, nie gwarantuje dostarczenia do skrzynki ani odczytania.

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

Podgląd pod http://127.0.0.1:8765 świadomie nie odczytuje sekretów i nie wysyła wiadomości. Testy API korzystają z SQLite w pamięci i atrap Cloudflare/Resend. Nie zastępują próby dostarczenia maila i Turnstile na produkcji.

Źródła: [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/), [walidacja Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email).

## Wdrożenie 2 grudnia 2026

Scalono do main i opublikowano commit 67f8c9fffbe9d2f3a0bbd63bc34e8bc6a3b51884 przez Wrangler (ręczne wdrożenie, bez automatycznego połączenia Git). Projekt: szkolne-hiciory. Adres: https://szkolne-hiciory.pages.dev/. Wersja: https://7bec1172.szkolne-hiciory.pages.dev/. Wysłano dist oraz skompilowane Pages Functions.

Potwierdzono HTTP 200, canonical i sitemap dla szkolnehiciory.pl, nagłówek CSP oraz API kontaktu available=false. W przeglądarce potwierdzono odtwarzanie jednym kliknięciem, usunięcie iframe po zamknięciu, menu mobilne i brak poziomego przewijania przy 390 px. Formularz pozostaje nieaktywny do konfiguracji usług. Domena własna i dostarczenie poczty nie zostały potwierdzone.
