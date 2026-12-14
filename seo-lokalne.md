# SEO lokalne, marka i zgodność z prawem — stan na 2026-12-15

Pierwszego miejsca w Google nie da się zagwarantować. W wynikach lokalnych (mapa) o pozycji decydują głównie: Wizytówka Google (trafność, odległość od szukającego, popularność), opinie i spójne dane firmy. Strona to jeden z elementów.

## Zrobione na stronie

- Tytuł, H1 i opis z „naprawa iPhone” i „Rybnik”; unikalne tytuły i opisy na wszystkich podstronach, canonical, Open Graph.
- Dane strukturalne: LocalBusiness (obszar działania, usługi), FAQPage, BreadcrumbList i Article w poradnikach.
- 8 poradników pod pytania lokalne i ogólne (bateria, ekran, ładowanie, aparat, głośnik, zalanie, Wi-Fi) z linkami wewnętrznymi.
- `sitemap.xml`, `robots.txt`, `llms.txt`; lekkie obrazy WebP.
- Usunięto z danych strukturalnych opinie o samym sobie (Google nie pokazuje dla nich gwiazdek).

## Do zrobienia poza stroną (w tej kolejności)

1. **Domena:** podpiąć stronę pod `mojiphone.pl` i ustawić przekierowania 301 ze starych adresów. Bez tego canonical wskazuje na stronę, której tam nie ma. Zmienić też domenę Umami we wszystkich plikach HTML.
2. **Wizytówka Google:** firma usługowa z obszarem działania; kategoria „Serwis telefonów komórkowych”; telefon 570 222 345, ta sama nazwa i strona; usługi z cenami; godziny; zdjęcia prawdziwego auta i techników; 1–2 posty w miesiącu.
3. **Opinie:** po każdej naprawie SMS z linkiem do opinii, bez nagród i bez filtrowania niezadowolonych. Odpowiadać na każdą.
4. **Spójne dane (NAP):** ta sama nazwa, telefon i adres w Wizytówce, Facebooku, Panoramie Firm, Zumi, Apple Business Connect, Bing Places.
5. **Search Console:** dodać domenę, wysłać sitemapę, po 4–6 tygodniach sprawdzić zapytania.
6. **Strony miast** (Żory, Wodzisław, Jastrzębie, Gliwice): dopiero gdy będzie prawdziwa treść o każdym z nich (dni dojazdu, zdjęcia, opinie). Kopie z podmienioną nazwą szkodzą.
7. **Linki lokalne:** portale rybnickie, sponsoring, partnerzy.

## Marka i sprzedaż

- Pozycjonowanie: „warsztat, który przyjeżdża do Ciebie”.
- Cztery obietnice, zawsze w tej kolejności: darmowy dojazd (Rybnik +30 km), darmowy telefon zastępczy, cena przed naprawą, gwarancja.
- Ton: prosto, na „Ty”, bez obietnic, których nie da się dotrzymać („zwykle w 20 minut”, nie „zawsze”).
- Warto dodać: prawdziwe zdjęcia auta serwisowego i techników, liczbę lat działalności, warunki gwarancji.

## Zgodność z prawem — blokery przed publikacją

To przegląd praktyczny, nie porada prawna; przed publikacją warto pokazać stronę prawnikowi.

- [ ] Pełna nazwa firmy, adres i **NIP** w stopce i polityce prywatności (art. 5 ustawy o świadczeniu usług drogą elektroniczną). Polityka ma puste miejsce na NIP.
- [ ] **Gwarancja na naprawę:** hasło jest na stronie, więc potrzebne są warunki (okres, zakres, jak reklamować). Kodeks cywilny wymaga oświadczenia gwarancyjnego (art. 577–577¹).
- [ ] Potwierdzić, że ceny są **brutto** (z VAT).
- [ ] Potwierdzić obietnice: telefon zastępczy za darmo, dojazd +30 km, ok. 20 minut.
- [ ] Opinie: na stronie jest informacja, że nie są weryfikowane. Cytaty muszą zostać wierne oryginałom.
- [ ] Apple: strona mówi, że serwis nie jest autoryzowany; nie używać logo Apple.
- [ ] Grafiki AI: są oznaczone jako wizualizacja poglądowa. Nie przedstawiać ich jako zdjęć firmy.
- [ ] Sprawdzić licencję i zasady Gemini dla komercyjnego użycia wygenerowanych obrazów i filmu (film ma niewidoczny znak SynthID).
- [ ] Czcionki z jsDelivr: najlepiej przenieść na własny serwer.

## Przegląd techniczny porad — zmiany

- Usunięto czyszczenie gniazda wykałaczką: Apple odradza wkładanie czegokolwiek do złącza.
- Program serwisowy iPhone 12: dopisano limit 3 lat od pierwszej sprzedaży.
- Bateria programowalna: dopisano, że nie jest częścią Apple.
- Usunięto wyłączenia odpowiedzialności za dane i nieudaną naprawę (ryzyko klauzul niedozwolonych wobec konsumentów).

### Do potwierdzenia przez technika

- Face ID po wymianie przedniej kamery (treść z FAQ klienta).
- Bateria programowalna bez komunikatu także na najnowszym iOS.
- Seria 11: FAQ mówi „tylko zamienniki”, cennik ma też baterię programowalną.
- Ekran oryginalny: cena części nowej czy używanej i termin.
