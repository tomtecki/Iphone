// =====================================================================
// PORADY „SPRAWDŹ SAM” — jedyne źródło dla całej strony.
// Czytają je: panel przy telefonie i cennik (app.js) oraz poradniki.
//
// Po zmianie tekstu uruchom:  node narzedzia/aktualizuj-poradniki.js
// (wpisze te same kroki do stron poradników).
//
// Zasady: tylko czynności bez otwierania telefonu i bez wkładania
// czegokolwiek do złączy. Nazwy menu jak w polskim iOS.
// =====================================================================

const RESTART = {
  nowe: "Naciśnij i puść przycisk głośniej, naciśnij i puść przycisk ciszej, następnie wciśnij i trzymaj przycisk boczny On/Off. Trzymaj około 30 sekund, aż zobaczysz logo Apple. W tym czasie pojawi się na ekranie informacja o wyłączeniu i ekran zrobi się czarny – dalej trzymaj! Puść dopiero gdy na ekranie pojawi się logo!",
  siodemka: "Trzymaj jednocześnie przycisk boczny On/Off i przycisk ciszej. Trzymaj około 30 sekund, aż zobaczysz logo Apple. W tym czasie pojawi się na ekranie informacja o wyłączeniu i ekran zrobi się czarny – dalej trzymaj! Puść dopiero gdy na ekranie pojawi się logo!",
  starsze: "Trzymaj jednocześnie przycisk Początek HOME (pod ekranem) i przycisk boczny On/Off. Trzymaj około 30 sekund, aż zobaczysz logo Apple. W tym czasie pojawi się na ekranie informacja o wyłączeniu i ekran zrobi się czarny – dalej trzymaj! Puść dopiero gdy na ekranie pojawi się logo!"
};

const PORADY = {
  screen: {
    nazwa: "Ekran",
    poradnik: "jak-sprawdzic-ekran-iphone.html",
    kroki: [
      "Zdejmij szkło ochronne i etui. Często pęka tylko naklejona ochrona.",
      "Przetrzyj ekran suchą ściereczką z mikrofibry.",
      "Otwórz Notatki, włącz rysowanie i zamaluj palcem cały ekran. Przerwy w linii to miejsca, gdzie dotyk nie działa.",
      "Zrób twardy restart (instrukcja niżej) i sprawdź, czy pasy, plamy lub samoczynny dotyk zostały."
    ],
    wyniki: [
      ["Pękła tylko ochrona", "Wystarczy nowe szkło ochronne."],
      ["Pękła szyba, obraz i dotyk bez zarzutu", "Przy oryginalnym ekranie można wymienić samą szybę."],
      ["Pasy, plamy, martwy dotyk", "Potrzebna wymiana wyświetlacza."]
    ],
    nieRob: [
      "Nie dociskaj pękniętego szkła. Zaklej je przezroczystą taśmą.",
      "Trzymaj telefon z dala od wody: pęknięty ekran nie chroni przed wilgocią.",
      "Nie podważaj i nie odklejaj ekranu."
    ],
    zadzwon: "Po restarcie obraz jest zielony, biały lub czarny, widać pasy albo dotyk działa sam."
  },
  battery: {
    nazwa: "Bateria",
    poradnik: "jak-sprawdzic-baterie-iphone.html",
    kroki: [
      "Wejdź w Ustawienia, Bateria, Kondycja baterii (w części wersji iOS: Kondycja i ładowanie).",
      "Odczytaj maksymalną pojemność i sprawdź, czy nie ma tam komunikatu o serwisie.",
      "W zakładce Bateria zobacz, które aplikacje zużywają najwięcej energii.",
      "Zaktualizuj iOS i aplikacje, włącz na dzień Tryb niskiego zużycia energii i porównaj czas pracy."
    ],
    wyniki: [
      ["90–100%", "Bateria w dobrym stanie. Przyczyny szukaj w aplikacjach i ustawieniach."],
      ["80–89%", "Zwykłe zużycie. Wymień, gdy czas pracy przestaje Ci wystarczać."],
      ["Poniżej 80%", "Bateria wyraźnie zużyta. Warto ją wymienić."]
    ],
    nieRob: [
      "Nie ładuj telefonu, gdy ekran odstaje od obudowy. To może być spuchnięta bateria: wyłącz telefon.",
      "Nie chłodź gorącego telefonu w lodówce ani zamrażarce.",
      "Nie otwieraj telefonu. Przebita bateria może się zapalić."
    ],
    zadzwon: "Kondycja spadła poniżej 80%, telefon sam się wyłącza albo obudowa się rozchodzi."
  },
  back: {
    nazwa: "Tylna klapka",
    poradnik: "problemy-z-iphone.html",
    kroki: [
      "Obejrzyj pęknięcie pod światło: czy to sama rysa, czy brakuje kawałków szkła.",
      "Zaklej pęknięte miejsca przezroczystą taśmą.",
      "Załóż etui, które osłania cały tył."
    ],
    wyniki: [
      ["Drobne pęknięcie bez ubytków", "Można chwilę poczekać, pod taśmą i w etui."],
      ["Ubytki lub dziury", "Wymień pilnie: do środka dostaje się kurz i wilgoć."]
    ],
    nieRob: [
      "Nie wyjmuj odłamków szkła.",
      "Trzymaj telefon z dala od wody i kurzu.",
      "Nie podgrzewaj i nie odklejaj tyłu samodzielnie."
    ],
    zadzwon: "Brakuje choć kawałka szkła albo pęknięcie dochodzi do aparatów."
  },
  camera: {
    nazwa: "Aparat",
    poradnik: "jak-sprawdzic-aparat-iphone.html",
    kroki: [
      "Przetrzyj obiektywy suchą ściereczką z mikrofibry i zdejmij etui.",
      "Zamknij aplikację Aparat i uruchom telefon ponownie.",
      "Zrób zdjęcie każdym obiektywem (np. 0,5× i 1×) oraz aparatem przednim.",
      "Włącz latarkę w Centrum sterowania."
    ],
    wyniki: [
      ["Plamka zawsze w tym samym miejscu", "Zabrudzenie albo uszkodzone szkło obiektywu."],
      ["Obraz drży lub nie łapie ostrości", "Zwykle uszkodzony moduł aparatu."],
      ["Czarny obraz i brak latarki", "Moduł aparatu albo jego zasilanie na płycie."]
    ],
    nieRob: [
      "Nie czyść pękniętego szkła na mokro.",
      "Nie zwlekaj, gdy w szkle jest ubytek: kurz uszkodzi cały aparat.",
      "Nie mocuj telefonu na motocyklu bez tłumienia drgań. Wibracje mogą uszkodzić aparat."
    ],
    zadzwon: "W szkle obiektywu jest ubytek, obraz drży albo aparat pokazuje czerń."
  },
  charging: {
    nazwa: "Ładowanie",
    poradnik: "iphone-nie-laduje.html",
    kroki: [
      "Spróbuj innego, sprawnego kabla i zasilacza.",
      "Przy alercie o płynie: odłącz kabel, delikatnie postukaj telefonem o dłoń gniazdem w dół i zostaw go w suchym, przewiewnym miejscu na co najmniej 30 minut.",
      "Gdy tył telefonu jest suchy, możesz go ładować bezprzewodowo, jeśli model to obsługuje.",
      "Poświeć latarką w gniazdo. Jeśli widać zabrudzenia, zostaw czyszczenie serwisowi."
    ],
    wyniki: [
      ["Działa z innym kablem", "Winny był kabel lub zasilacz."],
      ["Ładuje tylko po dociśnięciu", "Często wystarcza regeneracja gniazda."],
      ["Nie ładuje wcale", "Możliwe gniazdo, taśma, bateria lub płyta. Potrzebna diagnoza."]
    ],
    nieRob: [
      "Nie wkładaj do gniazda niczego: metalu, patyczków ani papieru.",
      "Nie susz suszarką i nie używaj sprężonego powietrza.",
      "Nie wkładaj telefonu do ryżu."
    ],
    zadzwon: "Inny kabel i zasilacz nic nie zmieniają, telefon nie widzi akcesoriów albo alert o płynie wraca."
  },
  speaker: {
    nazwa: "Głośniki",
    poradnik: "iphone-nie-slychac.html",
    kroki: [
      "Ustal, kto kogo nie słyszy. Ty źle słyszysz: głośnik. Ciebie źle słychać: mikrofon.",
      "Sprawdź wyciszenie i głośność, wyłącz Bluetooth.",
      "Nagraj kilka zdań w Dyktafonie i odtwórz. Potem zadzwoń na trybie głośnomówiącym.",
      "Delikatnie oczyść otwory głośnika i mikrofonu miękką, suchą szczoteczką."
    ],
    wyniki: [
      ["Cicho lub trzeszczy", "Często wystarcza regeneracja i nowa siatka."],
      ["Rozmówca słyszy Cię jak ze studni", "Zwykle mikrofon."],
      ["Całkowita cisza", "Możliwa wymiana głośnika albo usterka płyty."]
    ],
    nieRob: [
      "Niczego nie wkładaj w otwory.",
      "Nie przedmuchuj kompresorem. Zbyt duży strumień powietrza uszkodzi siatki ochronne.",
      "Nie przywracaj ustawień fabrycznych bez kopii zapasowej."
    ],
    zadzwon: "Po czyszczeniu i restarcie problem nadal wychodzi w Dyktafonie lub w rozmowie."
  },
  water: {
    nazwa: "Zalanie",
    poradnik: "zalany-iphone-co-robic.html",
    kroki: [
      "Wyciągnij telefon z cieczy i wyłącz go.",
      "Zdejmij etui i wytrzyj obudowę miękką ściereczką.",
      "Skieruj gniazdo w dół i delikatnie postukaj telefonem o dłoń.",
      "Zadzwoń do serwisu. Korozja postępuje także wtedy, gdy telefon jeszcze działa."
    ],
    wyniki: [
      ["Czysta woda, krótki kontakt, telefon działa", "Nie ładuj go kablem przez kilka godzin. Diagnoza nadal się opłaca."],
      ["Morze, basen, napój, zupa", "Osad niszczy płytę. Do serwisu jak najszybciej."],
      ["Nie włącza się lub restartuje", "Nie próbuj ładować. Potrzebna diagnostyka płyty."]
    ],
    nieRob: [
      "Nie ładuj i nie włączaj, żeby „sprawdzić, czy działa”.",
      "Nie susz suszarką, na kaloryferze ani w piekarniku.",
      "Nie wkładaj do ryżu i nie używaj sprężonego powietrza."
    ],
    zadzwon: "Zawsze po zalaniu czymś innym niż czysta woda i gdy telefon zachowuje się inaczej niż zwykle."
  },
  network: {
    nazwa: "Wi-Fi i zasięg",
    poradnik: "iphone-brak-wifi-zasiegu.html",
    kroki: [
      "Włącz i wyłącz tryb samolotowy, potem uruchom telefon ponownie.",
      "Sprawdź, czy problem jest tylko w jednej sieci Wi-Fi.",
      "Wyzeruj ustawienia sieci: Ustawienia, Ogólne, Przenieś lub wyzeruj iPhone’a, Wyzeruj, Wyzeruj ustawienia sieci. Zapamiętane hasła znikną.",
      "Przy braku zasięgu przełóż kartę SIM, zapytaj operatora o blokady i sprawdź, czy po wpisaniu *#06# pojawia się numer IMEI."
    ],
    wyniki: [
      ["Nie działa tylko w domu", "Winny jest router lub dostawca internetu."],
      ["Przełącznik Wi-Fi jest szary", "Możliwa usterka układu na płycie."],
      ["„Brak SIM” lub brak usług", "Karta, operator, blokada za raty albo modem telefonu."]
    ],
    nieRob: [
      "Nie przywracaj ustawień fabrycznych bez kopii zapasowej.",
      "Nie publikuj swojego numeru IMEI.",
      "Nie płać za naprawę, zanim nie sprawdzisz blokady u operatora."
    ],
    zadzwon: "Po wyzerowaniu ustawień sieci Wi-Fi, Bluetooth lub zasięg nadal nie wracają."
  }
};
