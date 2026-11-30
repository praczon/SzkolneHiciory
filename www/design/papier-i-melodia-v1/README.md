# Szkolne Hiciory · Papier i melodia

Kierunek 02 wybrany przez użytkownika. Wersja 1 wykonawcza, do akceptacji detali. Geometryczna adaptacja wybranego pomysłu, narysowana od nowa w SVG. Nie jest automatycznym obrysem planszy AI.

## Znak i logo
Kartka z zagiętym rogiem oraz białą parą nut, szałwiowa kartka w tle, trzy brzoskwiniowe kreski akcentu. Avatar zawiera sam znak. Favicon ma uproszczoną wersję bez tła i kresek. Jasne pliki logo służą do użycia na śliwkowym tle. Wariant jednokolorowy nie wymaga kolorowych akcentów.

Zostaw wokół znaku wolne miejsce o szerokości przynajmniej 1/8 jego wysokości. Pełne logo: zalecane minimum 190 px szerokości; poniżej użyj symbolu. Nie rozciągaj, nie dodawaj cienia i nie zmieniaj osobno kolorów elementów. Nie umieszczaj logo bezpośrednio na nieczytelnym zdjęciu.

## Kolory i typografia
Śliwka #533A71: marka, przyciski, nagłówki. Krem #FFF7E8: tła. Brzoskwinia #FFB38A i szałwia #A8C6B0: dekoracje i podkłady. Ciemny tekst #30243D: długie teksty i teksty piosenek. Jasne akcenty nie służą jako drobny tekst na kremowym tle.

Typografia: Lato Bold dla marki i nagłówków, Lato Regular dla treści; rezerwa Trebuchet MS i Arial. SVG zawierają edytowalny tekst, nie krzywe: do identycznego wyglądu potrzebna jest czcionka Lato. PNG mają utrwalony wygląd. Czcionki nie są dołączone. Przed wdrożeniem WWW należy osobno dostarczyć pliki fontów wraz z licencją lub wybrać stos systemowy i zaakceptować różnicę wyglądu. Do druku lub przekazania logo wykonawcy zamień tekst na krzywe.

## Ikony
Sześć funkcji: piosenki, teksty, karaoke, pobieranie, kalendarz, wideo. Kolorowe warianty papierowe od 40 px; proste warianty UI od 24 px. UI używają currentColor i jednolitej kreski. Nie używaj ikon bez opisów tam, gdzie funkcja może być niejasna. Przy ikonie z widoczną etykietą ustaw aria-hidden="true"; sam przycisk ikonowy wymaga dostępnej nazwy. Sprite: <svg aria-hidden="true"><use href="icons/sprite.svg#piosenki"/></svg>. Osadź sprite lokalnie lub sprawdź obsługę zewnętrznych use w docelowym środowisku.

## Social media
Avatar: 512 × 512, znak ze strefą bezpieczną na okrągłe kadrowanie. Post: 1080 × 1080. Miniatura: 1280 × 720. Podgląd linku: 1200 × 630. Przykładowe hasło „Mały wielki występ” jest treścią demonstracyjną, nie ogłoszeniem istniejącego utworu. Szablony SVG są edytowalne, PNG to gotowe podglądy. Rozmieszczenie elementów utrzymuj stałe; zmieniaj tytuł, etykietę oraz ilustrację. Podgląd z tytułem dłuższym niż wzorcowy wymaga ponownego sprawdzenia składu.

## Pliki i wdrożenie
logo/: wektory i podglądy. icons/: kolorowe ilustracje ikon; icons/ui/: ikony interfejsu; sprite.svg: sześć symboli UI. favicon/: SVG, PNG 16/32/48 i ICO. social/: avatar oraz szablony. brand-tokens.css/json: paleta i podstawowe wartości. podglad.html i plansza.png: przegląd zestawu. sources/build_brand.py: skrypt odtwarzający pliki; wymaga Windows, Chrome, Python i Pillow.

To pakiet identyfikacji: nie wdraża jeszcze strony ani nie publikuje materiałów. Przed publikacją pozostaje akceptacja szczegółów znaku i finalnych treści. Oryginalna plansza koncepcyjna i prompt są w ../proposals/.

## Weryfikacja kontrastu
- plum_on_cream: 8.92:1
- ink_on_cream: 13.64:1
- plum_on_peach: 5.46:1
- plum_on_sage: 5.14:1
