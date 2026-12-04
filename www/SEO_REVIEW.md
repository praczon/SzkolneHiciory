# SEO — audyt i wdrożenie 4 grudnia 2026

Zakres: działająca domena https://szkolnehiciory.pl i jej źródła. Kod 91f40c9, Pages 5a46f0ed. Zachowano prosty zatwierdzony układ głównej.

| Obszar | Wynik po poprawkach |
| --- | --- |
| Indeksowanie techniczne | Cztery publiczne strony mają index/follow i własny canonical. HTTPS działa. |
| Sitemap / robots | Poprawny XML, cztery kanoniczne URL-e; robots pozwala na crawl i wskazuje mapę. |
| Brakujące adresy | Własna strona 404 i prawdziwy status 404 zamiast kopii głównej z 200. |
| Duplikaty domen | Aktywne 301 www i głównego pages.dev na domenę bez www; ścieżki i query zachowane. Podglądy wersji zachowują nagłówek noindex. |
| Treść i wideo | Osobne strony obu piosenek, unikatowe title/description, jeden H1, statyczny odtwarzacz i VideoObject ze zweryfikowaną datą publikacji. Bez wymyślonych tekstów, statystyk i licencji. |
| Miniatury | Lokalne warianty 480/768/1280, srcset/sizes, pierwsza eager/high, druga lazy. Bez połączenia z YouTube dla samych miniaturek głównej. |
| Dostępność | Poprawiony kontrast stopki. Linki do szczegółów poza linkiem odtwarzania; bez zagnieżdżonych linków. |
| Kontakt | Publiczny kontakt@szkolnehiciory.pl, aktywne przekazywanie przez Cloudflare na Gmail. Użytkownik potwierdził dostawę formularza do Gmail. |
| Google Search Console | Domena zweryfikowana na koncie marki, mapa przesłana, prośba o indeksowanie głównej przyjęta. Stan inspekcji: wykryta — obecnie niezindeksowana. |

## Pomiar mobilny

| Parametr | Przed | Po |
| --- | ---: | ---: |
| Wydajność | 86 | 89 |
| Dostępność | 96 | 100 |
| Dobre praktyki | 100 | 100 |
| Podstawowe SEO Lighthouse | 100 | 100 |
| LCP | 4,0 s | 3,6 s |
| TBT | 0 ms | 0 ms |
| CLS | 0 | 0 |

[Raport po zmianach](https://pagespeed.web.dev/analysis/https-szkolnehiciory-pl/gha9yi0oaethmrxn7l82kc?form_factor=mobile). Emulowane urządzenie mobilne i 4G; brak danych użytkowników CrUX. Lighthouse nie potwierdza pozycji, zakończenia indeksowania ani wyników rozszerzonych. Nadal możliwa dalsza kompresja obrazów i poprawa LCP.

## Weryfikacja i dalszy stan

21 testów przechodzi; build sprawdza kanoniczne adresy stron i mapy, noindex podglądów oraz wykluczenie dokumentacji/sekretów. JSON-LD obu filmów poprawny; daty z metadanych oficjalnych watch pages YouTube. Sprawdzono lokalny podgląd desktop i 390 px, statyczny odtwarzacz, modal i zatrzymanie po zamknięciu. Na produkcji potwierdzono statusy, mapę, przekierowania, miniatury, poprawny publiczny e-mail i aktywność formularza.

Google przetwarza nową właściwość. Mapa i prośba o indeksowanie są zgłoszone; dalszy wynik należy oceniać w Search Console. Odbioru bezpośredniej poczty na alias nie potwierdzono testem E2E; reguła i DNS aktywne. Szczegóły w DEPLOYMENT.md.

Źródła: [Google — błędy crawlowania](https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors), [canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [SEO wideo](https://developers.google.com/search/docs/appearance/video), [VideoObject](https://developers.google.com/search/docs/appearance/structured-data/video), [Cloudflare — serwowanie stron i 404](https://developers.cloudflare.com/pages/configuration/serving-pages/).
