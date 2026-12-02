# Szkolne Hiciory

Strona WWW i materiały marki Szkolne Hiciory — piosenki dla dzieci do szkoły i przedszkola.

Kanał YouTube: https://www.youtube.com/@szkolnehiciory

## Struktura

- `www/` — źródła strony: HTML, CSS i JavaScript.
- `www/assets/` — logo, ilustracje i lokalny font Nunito z licencją.
- `www/design/muzyczna-iskra-v1/` — aktualny pakiet identyfikacji, w tym profilówka i baner YouTube.
- `www/design/proposals/` — propozycje graficzne.
- `www/design/archive/` — wcześniejsze wersje i materiały demonstracyjne.
- `www/PROJECT.md` — kontekst projektu i aktualne ustalenia.
- `www/README.md` — uruchomienie, funkcje i ograniczenia strony.
- `www/verification.md` — zapis wykonanych sprawdzeń.

## Podgląd lokalny

W katalogu www:

```sh
npm test
npm run build
npm run preview
```

Otwórz http://127.0.0.1:8765. Node.js 22+, bez instalowania zależności. Podgląd nie wysyła maili.

## Publikacja i stan

Domena: https://szkolnehiciory.pl. `npm run build:production` przygotowuje publiczne pliki w www/dist z właściwymi metadanymi SEO. Build nie kopiuje dokumentacji i archiwów. Nie zmieniono DNS ani hostingu. Formularz ma przygotowany backend i zabezpieczenia, ale wymaga konta usługi wysyłkowej oraz konfiguracji. Szczegóły: www/DEPLOYMENT.md; przegląd strony: www/SEO_REVIEW.md.
