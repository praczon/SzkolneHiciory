# Szkolne Hiciory — strona WWW

Lokalna strona w HTML, CSS i JavaScript. Aktualna marka: Muzyczna iskra; białe tło, śliwkowe nagłówki, brzoskwiniowe i szałwiowe akcenty, przypięty nagłówek.

## Uruchomienie

W katalogu www:

    python -m http.server 8765 --bind 127.0.0.1

Otwórz http://127.0.0.1:8765. index.html można też otworzyć bezpośrednio: wtedy piosenki odtwarzają się przez odnośnik do YouTube. Odtwarzanie osadzone wymaga podglądu HTTP/HTTPS i dostępu do YouTube. Strona nie wymaga instalacji zależności ani budowania.

## Aktualne dane

- Kanał: https://www.youtube.com/@szkolnehiciory
- Kontakt: szkolnehiciory@gmail.com
- „Zostaw nam po prostu czas”: https://www.youtube.com/watch?v=qEiEVDyPcsI
- „Mikołaju, wskakuj w sanie!”: https://www.youtube.com/watch?v=ySdRRowFhBw

Oba filmy i informacja o napisach karaoke potwierdzone na kanale 30 listopada 2026. Nie przypisujemy niepotwierdzonego wieku odbiorców, osobnych podkładów ani plików z tekstem.

## Funkcje

Cztery sekcje: powitanie z głównym przyciskiem promującym kanał YouTube, dwie opublikowane piosenki, O nas i Kontakt. Krótkie menu: Piosenki / O nas / Kontakt. YouTube pozostaje dostępny w nagłówku również na telefonie. Bez wyszukiwarki, filtrów, kalendarza i dodatkowych sekcji. Poprzednia wersja zachowana w design/archive/homepage-expanded.

Miniatury filmów pochodzą z YouTube. Każda karta ma jeden przycisk otwierający odtwarzanie. Osadzony odtwarzacz ładuje się po kliknięciu i jest usuwany po zamknięciu dialogu. W file:// używany jest odnośnik do filmu na YouTube. Repertuar aktualizowany ręcznie w tablicy songs w app.js. Bez JavaScript są dostępne bezpośrednie odnośniki do obu filmów.

Kontakt nadal działa przez mailto. Docelowy formularz z serwerową obsługą wysyłki i ochroną przed spamem nie jest jeszcze wdrożony; ta zmiana upraszcza układ strony. Nie dodano pozornego formularza.

## Metadane i wdrożenie

Tytuł, meta description, podstawowe Open Graph i dane Organization z sameAs kanału oraz e-mailem. Noindex/nofollow pozostaje w lokalnej wersji do wdrożenia pod docelową domeną. Nie ustawiono fikcyjnego canonical ani publicznego adresu grafiki OG. Przed publikacją uzupełnij te adresy i sitemapę oraz usuń blokadę indeksowania po kontroli.

Hosting planowany: GitHub i Cloudflare Pages. Strona nie jest opublikowana. Nie dodano analityki, backendu, CMS ani kont. Nunito jest dołączony lokalnie w assets/fonts wraz z licencją OFL; rezerwowo Trebuchet MS/Arial. Napisy logo w SVG są na krzywych.

## Zasoby

Aktualny pakiet: design/muzyczna-iskra-v1. tools/prepare_assets.py kopiuje bieżące zasoby marki, avatara i baner; zachowuje ilustrację hero. Testy i ograniczenia: verification.md. Kontekst projektu: PROJECT.md.

Aktualizacja wizualna: lokalny Nunito (zmienne grubości), krótsze powitanie, mała kompozycja iskry i nut na desktopie, bez dekoracyjnej ilustracji na telefonie. Miniatury piosenek są głównymi grafikami. Karty bez dodatkowej ramki i powtarzanych etykiet karaoke. Poprzedni wygląd w design/archive/before-visual-refresh.
