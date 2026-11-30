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

W katalogu głównym repozytorium:

```sh
python -m http.server 8765 --bind 127.0.0.1 --directory www
```

Otwórz http://127.0.0.1:8765. Strona nie wymaga instalacji zależności ani budowania.

## Stan

Prosta strona z promocją kanału, dwoma opublikowanymi utworami, opisem projektu i kontaktem. Publikacja strony oraz formularz kontaktowy z obsługą serwerową pozostają do przygotowania. Indeksowanie jest zablokowane do czasu wdrożenia pod docelową domeną.
