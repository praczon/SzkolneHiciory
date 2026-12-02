# Przegląd SEO i UX — 2 grudnia 2026

Zakres: lokalna strona Szkolne Hiciory i pliki do wdrożenia, bez zmieniania zatwierdzonego prostego układu, palety i Nunito. Potwierdzona domena: https://szkolnehiciory.pl. Usługa wysyłki formularza nie jest jeszcze założona. Nie potwierdzono publikacji domeny ani stanu indeksowania w Search Console.

## Najważniejsze ustalenia i rezultat

| Obszar | Ustalenie | Zmiana / stan |
| --- | --- | --- |
| Treść i linki | Karty utworów powstawały dopiero w JS, a miniatury nie reagowały na kliknięcie. | Dwa pełne artykuły są w HTML, każdy z prawdziwym href do filmu. JS jedynie ulepsza odtwarzanie. |
| Odtwarzanie | Trzeba było otworzyć podgląd i kliknąć drugi przycisk. | Pojedynczy klik miniatury/karty od razu tworzy odtwarzacz i uruchamia piosenkę. Escape/krzyżyk zatrzymuje film i oddaje fokus. W file:// oraz bez JS działa bezpośredni YouTube. |
| Identyfikacja | YouTube był tekstem ze strzałką. | Własny symbol odtwarzania w śliwkowej/białej kolorystyce, w nagłówku, CTA i stopce. Nie zmieniono logotypu Szkolnych Hiciorów. |
| Kontakt | Adres był publiczny w HTML, mailto i JSON-LD. | Usunięty z bieżących plików publicznych. Jest formularz i backend z zabezpieczeniami; aktywacja wymaga konfiguracji. Adres mógł pozostać w wcześniejszej historii Git i opisie kanału — to osobne, wcześniej publiczne miejsca. |
| Indeksowanie | Wersja lokalna miała noindex/nofollow. | Podgląd zachowuje noindex, follow. Wyłącznie jawny build produkcyjny ustawia index, follow. Nie usunięto zabezpieczenia z podglądu. |
| Metadane | Brak canonical, og:url, absolutnego og:image i sitemapy. | Build produkcyjny generuje je dla szkolnehiciory.pl, z publicznej konfiguracji. Grafika social-preview.png lokalna, 1200×630. |
| Dane strukturalne | Organization z sameAs było właściwe; zawierało publiczny e-mail. | Organization bez e-maila; build dodaje właściwy URL i logo. Nie dopisano fikcyjnych uploadDate, ocen, statystyk ani niekompletnego VideoObject. |
| Publikowane pliki | Serwowanie całego www udostępniałoby też design i dokumentację. | Czysty folder dist zawiera wyłącznie pliki strony i assets. Sekrety, źródła funkcji i archiwa są poza publicznym folderem. |
| Dostępność | Skip link, lang=pl, nagłówki i focus już były. | Pozostały. Miniatury to linki obsługiwane klawiaturą. Menu zachowuje linki bez JS. Pola formularza mają etykiety, komunikat stanu i walidację. |

## Co już jest dobre

Jedno H1, opisowy title i meta description, czytelne sekcje, polski język, lokalny font, podane rozmiary obrazów, lazy loading miniaturek, brak automatycznego odtwarzacza przed interakcją. Białe tło i śliwkowa typografia mają wyraźny kontrast; brzoskwinia/szałwia pozostają akcentami. Zwiększono treści opisowe do 16 px i drugorzędne metadane do czytelniejszych rozmiarów.

## Pozostaje przed uruchomieniem

1. Hosting/DNS/HTTPS dla szkolnehiciory.pl; kod i publiczne adresy nie dowodzą wdrożenia.
2. Resend lub inna uzgodniona usługa, zweryfikowany nadawca, Turnstile, binding D1 i rzeczywista informacja o przetwarzaniu danych. Bez tego formularz informuje o niedostępności i nie pokazuje fikcyjnego sukcesu.
3. Produkcyjny test dostarczenia maila, ochrony formularza, nagłówków i odtwarzania na urządzeniu fizycznym/Safari.
4. Potwierdzenie publicznego dostępu do og:image, canonical/redirectów i sitemap.xml, potem Search Console. Nie podano wyniku Lighthouse/Core Web Vitals ani gwarancji pozycji w Google.
5. Z czasem osobne podstrony utworów z oryginalnym tekstem i zweryfikowanymi metadanymi. Modal na landing page nie jest pełną strategią SEO wideo. Nie przywracamy teraz dużego katalogu i filtrów przy dwóch piosenkach.

## Weryfikacja

Testy Node obejmują budowanie podglądu/produkcji, wykluczenie prywatnych plików, statyczne linki, brak publicznego odbiorcy, walidację formularza i zabezpieczeń, atomiczny limiter w prawdziwym SQLite oraz odrzucenie błędów dostawców. Dodatkowo kontrola w przeglądarce: pojedynczy klik miniatury rzeczywiście uruchomił pierwszy film, zamknięcie usunęło iframe, a formularz i menu działały bez poziomego przewijania przy 320, 390 i 768 px. Stan nieaktywnej wysyłki zgodny z brakiem konfiguracji. Nie wykonano prawdziwej wysyłki ani produkcyjnego testu Turnstile.

Źródła: [linki indeksowalne przez Google](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [SEO wideo](https://developers.google.com/search/docs/appearance/video), [wymagane dane VideoObject](https://developers.google.com/search/docs/appearance/structured-data/video), [Open Graph](https://ogp.me/). Szczegóły konfiguracji: DEPLOYMENT.md.
