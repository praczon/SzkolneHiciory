# Weryfikacja prototypu

- Składnia app.js: node --check, poprawna.
- Lokalna strona: HTTP 200.
- Przeglądarka desktopowa: 6 przykładowych utworów, prawidłowy układ nagłówka i ilustracji.
- Wyszukiwanie bez polskich znaków: „mikolaj” zwraca „Mikołaju, to my!”.
- Brak wyników: widoczny komunikat i przycisk resetu.
- Wiek „Klasy 4–6”: dwa właściwe wyniki.
- Okazja „Babcia i Dziadek”: jeden właściwy wynik.
- Kalendarz, wiosna: wyświetla „Zielono mi!” i ustawia odpowiedni filtr.
- Dialog: otwarcie, Escape i przywrócenie fokusu do przycisku utworu potwierdzone.
- Widok mobilny przy ustawieniu 390 × 844: bez poziomego przewijania (szerokość dokumentu i dostępnego obszaru po odjęciu paska przewijania: 375 px), czytelny hero i katalog.
- Menu mobilne: otwiera się i zamyka po wyborze odnośnika.
- Błędy konsoli na testowanej karcie: brak.

Test pobrania przez zdarzenie download narzędzia przeglądarkowego nie zakończył się odpowiedzią i zatrzymał tamtą kartę; nie traktujemy go jako zaliczonego. Ostateczna wersja używa zwykłego odnośnika download do pliku TXT zamiast generowanego w pamięci Blob. Dostępność plików sprawdzana oddzielnie przez HTTP. Zachowanie pobierania w systemowej przeglądarce pozostaje do potwierdzenia.

Nie sprawdzano prawdziwego telefonu, Safari, czytnika ekranu, hostingu produkcyjnego ani rzeczywistych nagrań. Nie ma jeszcze finalnych danych i treści produkcyjnych. To lokalny prototyp.

Dodatkowo sprawdzone szerokości 320 i 768 px: brak poziomego przewijania. Sześć plików TXT: HTTP 200, prawidłowa treść demonstracyjna.

Po zmianie tła i menu: body rgb(255,255,255); nagłówek sticky top=0 po przewinięciu na desktopie i przy szerokości 390 px. Kotwica sekcji na desktopie odsunięta poniżej nagłówka (112 px przy wysokości nagłówka 88 px). Brak poziomego przewijania w widoku mobilnym.


## Aktualizacja 30 listopada 2026 — prawdziwy kanał i repertuar

- Kanał odczytany w przeglądarce: dwa filmy; tytuły, ID, miniatury oraz napisy karaoke potwierdzone. Indeks wyszukiwarki jeszcze nie zwracał kanału; wykorzystano jego stronę, nie wyniki wyszukiwania.
- app.js: node --check bez błędów. Lokalne zasoby, kotwice i niepowtarzalne ID poprawne; linki do nowych kart mają noopener. JSON-LD poprawny i zawiera podany kanał/e-mail.
- Wyniki: „mikolaj sanie” → jeden właściwy film; brak wyników → komunikat i reset; Mikołajki → jeden wynik; reset → dwa utwory.
- Odtwarzacz nie istnieje przed kliknięciem. Po kliknięciu rzeczywiście odtwarzał „Mikołaju, wskakuj w sanie!” — przyciski pauzy i upływający czas w osadzonym YouTube. Po zamknięciu iframe usunięty, fokus wraca do przycisku piosenki.
- Kontakt: poprawny mailto:szkolnehiciory@gmail.com. Menu mobilne rozwija się i zamyka po wyborze Kontakt. Nagłówek sticky ma top=0 po przewinięciu.
- Szerokości 320, 390 i 768 px: brak poziomego przewijania. Brak uszkodzonych załadowanych obrazów i błędów konsoli w sprawdzonej karcie.
- Linki YouTube kierują do prawdziwych filmów. W file:// udostępniamy odtwarzanie przez YouTube, bez wadliwego osadzenia wymagającego referrera HTTP.
- Nie potwierdzano drugiego filmu przez osobny test pełnego odtwarzania, Safari ani urządzenia fizycznego. Bez publikacji i automatycznej synchronizacji repertuaru.

Wcześniejsze wyniki dotyczą poprzedniego prototypu; filtry wieku, demonstracyjne teksty i pobieranie TXT zostały zastąpione aktualnym katalogiem opublikowanych filmów.

## Uproszczony układ — 30 listopada 2026
Cztery sekcje, dwie karty piosenek, trzy linki menu. Brak odwołań JavaScript do usuniętej wyszukiwarki, filtrów i kalendarza; składnia JS i kotwice poprawne. W przeglądarce: oba utwory wyświetlone; podgląd pierwszej piosenki otwiera się, Escape zamyka i przywraca fokus. Przycisk YouTube widoczny w nagłówku przy szerokościach 320 i 768 px; brak poziomego przewijania. Menu mobilne otwiera się i zamyka po wyborze O nas. Błędy konsoli: brak. Wcześniejszy test rzeczywistego odtwarzania pozostaje aktualny — kod odtwarzacza nie został zmieniony.


## Odświeżenie wizualne — 30 listopada 2026

Nunito dołączony lokalnie z licencją OFL; font przez HTTP 200, poprawny nagłówek TTF. SVG nowej ilustracji poprawny. Składnia app.js bez błędów. Desktop: wysokość powitania 357 px, początek miniaturek 567 px (wcześniej samo powitanie 651 px). Widok 390 × 844: pierwsza miniatura na pozycji 478 px, bez poziomego przewijania. Widok 320 px: miniatura od 462 px, brak poziomego przewijania; menu otwiera się i zamyka, podgląd utworu otwiera właściwy film i zamyka się Escape. Widok 768 px: brak poziomego przewijania. Konsola testowanej karty bez błędów. Zachowano cztery sekcje i odnośniki YouTube. Logika odtwarzacza pozostała bez zmian.
