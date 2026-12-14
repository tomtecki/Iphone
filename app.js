// Logika strony głównej: wybór modelu, panel części, porady "zrób to sam",
// cennik i wycena na WhatsApp. Ceny bierze wyłącznie z cennik.js.
// Animację 3D obsługuje phone3d.js (komunikacja przez zdarzenia "mi:*").
(() => {
  "use strict";

  const PHONE = "48570222345";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function track(name, data) {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(name, data);
    }
  }

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ---------------------------------------------------------------- części

  const PARTS = [
    {
      id: "screen",
      name: "Ekran",
      title: "Wyświetlacz i szyba",
      intro: "Pęknięcie, pasy, plamy albo dotyk, który nie słucha.",
      keys: ["wyswietlaczZamiennik", "wyswietlaczOled", "wyswietlaczOryginalny", "szybaWyswietlacza"],
      diy: {
        steps: [
          "Sprawdź, czy pękło tylko naklejone szkło ochronne. Jeśli tak, odklej je i obejrzyj ekran pod spodem.",
          "Dotyk sam klika? Zdejmij szkło i etui, przetrzyj ekran suchą ściereczką z mikrofibry.",
          "Zrób twardy reset (instrukcja poniżej).",
          "Pęknięty ekran zaklej przezroczystą taśmą, żeby nie kaleczył palców i nie łapał wilgoci."
        ],
        reset: true,
        call: "Obraz jest zielony lub biały po resecie, widać pasy albo dotyk nadal wariuje."
      }
    },
    {
      id: "battery",
      name: "Bateria",
      title: "Bateria",
      intro: "Krótko trzyma, telefon się wyłącza albo sam grzeje.",
      keys: ["bateriaZamiennik", "bateriaProgramowalna", "bateriaOryginalna"],
      diy: {
        steps: [
          "Wejdź w Ustawienia, potem Bateria i Kondycja baterii. Poniżej 80% maksymalnej pojemności czas na wymianę.",
          "W tym samym miejscu zobaczysz, które aplikacje zużywają najwięcej energii.",
          "Wyłącz Odświeżanie w tle (Ustawienia, Ogólne) i zmniejsz jasność albo włącz Tryb niskiego zużycia energii.",
          "Telefon gorący? Odłącz ładowarkę, zdejmij etui i odłóż w cień. Nigdy do lodówki."
        ],
        call: "Ekran odstaje od obudowy. To może być spuchnięta bateria: wyłącz telefon, nie ładuj go i nie dociskaj."
      }
    },
    {
      id: "back",
      name: "Tylna klapka",
      title: "Szkło tylne (klapka)",
      intro: "Wymieniamy samo szkło, razem z ramką wyspy aparatów. Boki telefonu zostają.",
      keys: ["szybaTylna"],
      diy: {
        steps: [
          "Zaklej pęknięcie taśmą i załóż etui.",
          "Trzymaj telefon z dala od wody i kurzu.",
          "Obejrzyj uszkodzenie: rysa w formie pajączka może chwilę poczekać, dziury i ubytki już nie."
        ],
        call: "Brakuje choć kawałka szkła. Wilgoć i kurz mogą uszkodzić aparaty, a nawet płytę główną."
      }
    },
    {
      id: "camera",
      name: "Aparat",
      title: "Aparaty i szkło obiektywu",
      intro: "Zdjęcia nieostre, obraz drży, czarny ekran w aparacie albo pęknięte oczko.",
      keys: ["kameraTylna", "szkloAparatu", "kameraPrzednia"],
      diy: {
        steps: [
          "Przetrzyj obiektywy suchą mikrofibrą i zdejmij etui.",
          "Zamknij aplikację Aparat i uruchom telefon ponownie.",
          "Porównaj aparat przedni i tylny oraz sprawdź latarkę. Przy zepsutym aparacie tylnym latarka zwykle też nie działa."
        ],
        call: "Obraz drży lub nie łapie ostrości, albo w szkle obiektywu jest ubytek."
      }
    },
    {
      id: "charging",
      name: "Ładowanie",
      title: "Gniazdo ładowania i mikrofon",
      intro: "Czyścimy i diagnozujemy złącze, sprawdzamy kabel, taśmę ładowania oraz objawy związane z wolnym lub przerywanym ładowaniem.",
      keys: ["gniazdoLadowania"],
      tip: "Jeśli telefon ładuje po dociśnięciu kabla, często wystarczy regeneracja za około połowę ceny wymiany.",
      diy: {
        steps: [
          "Spróbuj innego kabla i innej ładowarki.",
          "Przy komunikacie o płynie odłącz kabel, delikatnie postukaj telefonem gniazdem w dół o dłoń i odczekaj co najmniej 30 minut, najlepiej kilka godzin.",
          "Niczego nie wkładaj do gniazda, nie używaj suszarki ani sprężonego powietrza. Czyszczenie zostaw serwisowi."
        ],
        call: "Inny kabel i ładowarka nic nie zmieniają albo telefon nie widzi akcesoriów."
      }
    },
    {
      id: "speaker",
      name: "Głośniki",
      title: "Głośniki",
      intro: "Cicho, trzeszczy albo cisza w słuchawce.",
      keys: ["regeneracjaGlosnikow", "glosnikGorny", "glosnikDolny"],
      tip: "Gdy głośnik gra cicho, brzęczy lub trzeszczy, zwykle wystarczy regeneracja i nowa siatka.",
      diy: {
        steps: [
          "Ustal, kto kogo nie słyszy. Ty źle słyszysz: głośnik. Ciebie źle słychać: mikrofon.",
          "Sprawdź przełącznik wyciszenia i głośność, wyłącz Bluetooth.",
          "Nagraj coś w Dyktafonie i odtwórz. Potem zadzwoń na trybie głośnomówiącym.",
          "Siatkę głośnika oczyść miękką, suchą szczoteczką. Niczego nie wkładaj do środka."
        ],
        call: "Głośnik nie wydaje żadnego dźwięku."
      }
    },
    {
      id: "board",
      name: "Płyta główna",
      title: "Płyta główna, zalanie, sieć",
      intro: "Po zalaniu otwieramy telefon, oceniamy ślady cieczy i informujemy, co trzeba naprawiać. Nie obiecujemy cudów, tylko rzetelną ocenę.",
      keys: [],
      diy: {
        steps: [
          "Po zalaniu wyłącz telefon i nie podłączaj ładowarki. Ryż nie pomaga.",
          "Brak zasięgu: wpisz *#06#. Jeśli nie pojawia się numer IMEI, prawdopodobnie uszkodzony jest modem telefonu.",
          "Możesz też wyzerować ustawienia sieci: Ustawienia, Ogólne, Przenieś lub wyzeruj iPhone'a. Zapamiętane hasła Wi-Fi znikną.",
          "Przełóż kartę SIM i sprawdź u operatora (Orange, Plus, Play, T-Mobile), czy telefon nie jest zablokowany za zaległe raty."
        ],
        call: "Telefon nie reaguje, restartuje się w kółko albo był w wodzie. Liczy się czas."
      }
    }
  ];

  const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p]));
  const SERVICE_BY_KEY = Object.fromEntries(USLUGI.map((s) => [s.klucz, s]));

  const SHORT_NAMES = {
    wyswietlaczZamiennik: "Wyświetlacz, zamiennik",
    wyswietlaczOled: "Wyświetlacz OLED",
    wyswietlaczOryginalny: "Wyświetlacz oryginalny",
    szybaWyswietlacza: "Sama szyba wyświetlacza",
    bateriaZamiennik: "Bateria, zamiennik",
    bateriaProgramowalna: "Bateria programowalna",
    bateriaOryginalna: "Bateria oryginalna Apple",
    szybaTylna: "Szkło tylne",
    szkloAparatu: "Szkło obiektywu",
    kameraTylna: "Aparat tylny",
    kameraPrzednia: "Aparat przedni (selfie)",
    gniazdoLadowania: "Gniazdo ładowania / mikrofon",
    glosnikGorny: "Głośnik górny (do ucha)",
    glosnikDolny: "Głośnik dolny (głośnomówiący)",
    regeneracjaGlosnikow: "Regeneracja głośnika"
  };

  // ---------------------------------------------------------------- model

  // Numer serii do reguł z FAQ klienta. X / XS / XR = 10, SE = null.
  function series(item) {
    if (/SE/.test(item.model)) return null;
    if (/Air/.test(item.model)) return 17;
    if (/iPhone X/.test(item.model)) return 10;
    const match = item.model.match(/iPhone (\d+)/);
    return match ? Number(match[1]) : null;
  }

  // Co klient zobaczy po naprawie i od czego zależy termin (źródło: FAQ klienta).
  function note(item, key) {
    const n = series(item);
    const messageInSettings = n !== null && n >= 11 ? " W Ustawieniach pojawi się informacja o wymienionej części." : "";
    switch (key) {
      case "wyswietlaczZamiennik":
        return "Dobry zamiennik Incell. Trochę inna temperatura barw i grubość ramki." + messageInSettings;
      case "wyswietlaczOled":
        return "Kolory jak w oryginale, wygląd bardzo zbliżony." + messageInSettings;
      case "wyswietlaczOryginalny":
        return "Część nowa lub używana, termin potwierdzimy przy wycenie. Używana pokaże się w historii serwisu jako „Użyte”.";
      case "szybaWyswietlacza":
        return "Tylko gdy ekran jest oryginalny, bez pasów i plam, a dotyk działa wszędzie.";
      case "bateriaZamiennik":
        if (n === null) return "Tańsza opcja. O komunikacie w Ustawieniach powiemy przy wycenie.";
        if (n <= 10) return "Kondycja baterii nadal pokazuje się w procentach.";
        if (n === 11) return "W Ustawieniach pojawi się komunikat o wymienionej części.";
        return "Kondycja pokazuje się w procentach, z komunikatem o wymienionej części.";
      case "bateriaProgramowalna":
        return "Nie jest częścią Apple. Po zaprogramowaniu pokazuje procenty kondycji bez komunikatu o części.";
      case "bateriaOryginalna":
        return "Oryginalna część Apple, z pełną kalibracją baterii.";
      case "szybaTylna": {
        const laser = n === null || (n >= 8 && n <= 13) || /14 Pro/.test(item.model);
        return laser
          ? "Stare szkło usuwamy laserem, więc telefon zabieramy na co najmniej 1 dzień roboczy."
          : "Wymieniamy na miejscu, w około 30 minut.";
      }
      case "kameraTylna":
        if (n !== null && n >= 12) return "W Ustawieniach pojawi się komunikat o wymienionej części.";
        return "Bez komunikatów w Ustawieniach.";
      case "kameraPrzednia":
        return n !== null && n >= 10 ? "Żeby Face ID działało, moduł trzeba przelutować i zaprogramować." : "";
      case "szkloAparatu":
        return "Przy ubytku w szkle wymień pilnie, zanim kurz uszkodzi cały aparat.";
      default:
        return "";
    }
  }

  function priceOf(item, key) {
    const raw = item[key];
    if (raw === null || raw === undefined) return null;
    const match = String(raw).trim().match(/^(\d+)(\**)$/);
    if (!match) return null;
    let time = CZAS_GWIAZDKA[match[2]] || CZAS_STANDARD;
    // FAQ klienta: przednia kamera z Face ID (seria X i nowsze) to 2-3 dni.
    const n = series(item);
    if (key === "kameraPrzednia" && n !== null && n >= 10) time = CZAS_GWIAZDKA["*"];
    return { amount: Number(match[1]), time };
  }

  const zl = (amount) => `${amount.toLocaleString("pl-PL")} zł`;

  const state = {
    model: null,
    part: null,
    tab: "price",
    filter: "all",
    basket: new Set()
  };

  const findModel = (name) => CENNIK.find((item) => item.model === name) || null;
  const current = () => (state.model ? findModel(state.model) : null);

  const GENERATIONS = [...new Set(CENNIK.map((item) => item.generation))];
  const generationLabel = (generation) =>
    generation === "iPhone X / XS / XR" ? "X, XS, XR" : generation.replace("iPhone ", "");

  function normalize(text) {
    return text.toLowerCase().replace(/iphone|apple/g, "").replace(/[^a-z0-9]/g, "");
  }

  function setModel(name, source) {
    const item = findModel(name);
    if (!item || state.model === name) return;
    state.model = name;
    state.basket.clear();
    try {
      localStorage.setItem("mi-model", name);
    } catch (error) {
      /* tryb prywatny: wybór po prostu nie zostanie zapamiętany */
    }
    track("model_selected", { model: name, source });
    renderAll();
  }

  // ------------------------------------------------- wybór modelu (2 miejsca)

  function createPicker(root) {
    const id = root.dataset.picker;
    root.innerHTML = `
      <label class="picker-search" for="search-${id}">Jaki masz iPhone?</label>
      <input id="search-${id}" type="search" placeholder="Wpisz np. 13 pro" autocomplete="off" enterkeyhint="done">
      <div class="picker-results" data-results hidden></div>
      <div class="picker-browse" data-browse>
        <div class="chips chips-generation" role="group" aria-label="Generacja" data-generations></div>
        <div class="chips chips-variant" role="group" aria-label="Wariant" data-variants></div>
      </div>`;

    const input = $("input", root);
    const results = $("[data-results]", root);
    const browse = $("[data-browse]", root);
    const generations = $("[data-generations]", root);
    const variants = $("[data-variants]", root);
    let openGeneration = null;

    const modelButton = (item, label) =>
      `<button type="button" class="chip" data-model="${escapeHtml(item.model)}" aria-pressed="${item.model === state.model}">${escapeHtml(label)}</button>`;

    function render() {
      const item = current();
      if (item) openGeneration = item.generation;
      generations.innerHTML = GENERATIONS.map(
        (g) => `<button type="button" class="chip" data-generation="${escapeHtml(g)}" aria-pressed="${g === openGeneration}">${generationLabel(g)}</button>`
      ).join("");
      variants.innerHTML = openGeneration
        ? CENNIK.filter((m) => m.generation === openGeneration).map((m) => modelButton(m, m.model)).join("")
        : "";
    }

    input.addEventListener("input", () => {
      const query = normalize(input.value);
      const searching = input.value.trim() !== "";
      results.hidden = !searching;
      browse.hidden = searching;
      if (!searching) return;
      // Najpierw dokładne trafienie, potem początek nazwy, potem reszta.
      const rank = (m) => {
        const name = normalize(m.model);
        if (name === query) return 0;
        return name.startsWith(query) ? 1 : 2;
      };
      const matches = query
        ? CENNIK.filter((m) => normalize(m.model).includes(query)).sort((a, b) => rank(a) - rank(b)).slice(0, 8)
        : [];
      results.innerHTML = matches.length
        ? matches.map((m) => modelButton(m, m.model)).join("")
        : `<p>Nie mamy takiego modelu na liście. Zadzwoń: <a href="tel:+${PHONE}">570 222 345</a>.</p>`;
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        const first = $("[data-model]", results);
        if (first && !results.hidden) first.click();
      }
    });

    root.addEventListener("click", (event) => {
      const generation = event.target.closest("[data-generation]");
      if (generation) {
        openGeneration = generation.dataset.generation;
        const inGeneration = CENNIK.filter((m) => m.generation === openGeneration);
        if (inGeneration.length === 1) setModel(inGeneration[0].model, id);
        else render();
        const again = $(`[data-generation="${CSS.escape(openGeneration)}"]`, generations);
        if (again) again.focus({ preventScroll: true });
        return;
      }
      const model = event.target.closest("[data-model]");
      if (model) {
        input.value = "";
        results.hidden = true;
        browse.hidden = false;
        setModel(model.dataset.model, id);
        render();
      }
    });

    return { render };
  }

  // ------------------------------------------------------------ wiersze cen

  function priceRow(item, key) {
    const price = priceOf(item, key);
    if (!price) return "";
    const chosen = state.basket.has(key);
    const text = note(item, key);
    const recommended = key === "bateriaZamiennik" ? '<span class="tag">Zwykle najbardziej się opłaca</span>' : "";
    return `
      <li class="price-row${chosen ? " is-chosen" : ""}">
        <div class="price-row-main">
          <strong>${SHORT_NAMES[key]}</strong>
          ${recommended}
          ${text ? `<p>${text}</p>` : ""}
          <span class="time${price.time === CZAS_STANDARD ? " time-now" : ""}">${price.time}</span>
        </div>
        <div class="price-row-side">
          <span class="amount">${zl(price.amount)}</span>
          <button type="button" class="add" data-add="${key}" aria-pressed="${chosen}" aria-label="${chosen ? "Usuń z wyceny" : "Dodaj do wyceny"}: ${SHORT_NAMES[key]}">${chosen ? "Dodane" : "Wybierz"}</button>
        </div>
      </li>`;
  }

  function priceList(item, part) {
    if (part.id === "board") {
      return `
        <div class="quote-only">
          <p><strong>Wycena po darmowej i niezobowiązującej diagnozie.</strong></p>
          <p>Naprawa układu sieciowego trwa zwykle 3–5 dni roboczych. To precyzyjna praca na płycie, która nie zawsze się udaje i niesie ryzyko, że telefon przestanie działać. Omawiamy to przed rozpoczęciem, a za nieudaną próbę nie pobieramy opłaty.</p>
          <p>Na czas naprawy dajemy darmowy telefon zastępczy.</p>
          <a class="btn btn-primary" href="tel:+${PHONE}" data-track="phone_part_board">Zadzwoń: 570 222 345</a>
        </div>`;
    }
    const rows = part.keys.map((key) => priceRow(item, key)).join("");
    if (!rows) return `<p class="quote-only">Dla tego modelu wycenimy naprawę telefonicznie: <a href="tel:+${PHONE}">570 222 345</a>.</p>`;
    return `${part.tip ? `<p class="advice">${part.tip}</p>` : ""}<ul class="price-rows">${rows}</ul>`;
  }

  function resetSteps(item) {
    const n = item ? series(item) : null;
    const modern = "Naciśnij i puść głośniej, potem ciszej, a następnie trzymaj przycisk boczny, aż zobaczysz logo Apple.";
    if (!item) return { label: "iPhone 8 i nowszy", text: modern };
    if (/SE \(2016\)|5s|iPhone 6/.test(item.model)) {
      return { label: item.model, text: "Przytrzymaj jednocześnie przycisk Home i przycisk zasilania, aż zobaczysz logo Apple." };
    }
    if (n === 7) return { label: item.model, text: "Przytrzymaj jednocześnie przycisk boczny i ciszej, aż zobaczysz logo Apple." };
    return { label: item.model, text: modern };
  }

  function diyView(part) {
    const reset = resetSteps(current());
    return `
      <ol class="diy-steps">${part.diy.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
      <details class="reset"${part.diy.reset ? " open" : ""}>
        <summary>Jak zrobić twardy reset (${escapeHtml(reset.label)})</summary>
        <p>${reset.text} Dane zostają na telefonie.</p>
      </details>
      <div class="call-when">
        <h3>Kiedy przestać i zadzwonić</h3>
        <p>${part.diy.call}</p>
        <a class="btn btn-primary" href="tel:+${PHONE}" data-track="phone_diy">Zadzwoń: 570 222 345</a>
      </div>
      <p class="fineprint">Te kroki wykonujesz na własną odpowiedzialność. Nie otwieraj telefonu samodzielnie: przebita bateria może się zapalić.</p>`;
  }

  // ------------------------------------------------------------- panel części

  const panel = $("[data-panel]");
  const panelTitle = $("[data-panel-title]");
  const panelIntro = $("[data-panel-intro]");
  const panelBody = $("[data-panel-body]");
  const panelPicker = $("[data-panel-picker]");
  const panelModel = $("[data-panel-model]");
  let pickerOpen = false;
  let opener = null;

  function renderPanel() {
    const part = PART_BY_ID[state.part];
    if (!part) return;
    const item = current();
    panelTitle.textContent = part.title;
    panelIntro.textContent = part.intro;
    $$("[data-tab]", panel).forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.tab === state.tab)));

    const wantsPicker = state.tab === "price" && part.id !== "board" && (!item || pickerOpen);
    panelPicker.hidden = !wantsPicker;
    panelModel.hidden = !(state.tab === "price" && part.id !== "board" && item && !pickerOpen);
    if (item) $("strong", panelModel).textContent = item.model;

    if (state.tab === "diy") {
      panelBody.innerHTML = diyView(part);
    } else if (part.id === "board") {
      panelBody.innerHTML = priceList(item, part);
    } else if (item && !pickerOpen) {
      panelBody.innerHTML = priceList(item, part);
    } else {
      panelBody.innerHTML = item ? "" : `<p class="empty">Wybierz model, a od razu pokażemy cenę i czas naprawy.</p>`;
    }
  }

  function openPart(id, source) {
    if (!PART_BY_ID[id]) return;
    if (panel.hidden) opener = document.activeElement;
    state.part = id;
    state.tab = "price";
    pickerOpen = false;
    panel.hidden = false;
    document.body.classList.add("panel-open");
    renderPanel();
    panelBody.parentElement.scrollTop = 0;
    renderDock();
    document.dispatchEvent(new CustomEvent("mi:active", { detail: { id } }));
    track("part_opened", { part: id, source });
    $("[data-panel-close]").focus({ preventScroll: true });
  }

  function closePanel(restoreFocus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    state.part = null;
    document.body.classList.remove("panel-open");
    renderDock();
    document.dispatchEvent(new CustomEvent("mi:active", { detail: { id: null } }));
    if (restoreFocus && opener && opener.isConnected) opener.focus({ preventScroll: true });
  }

  function renderDock() {
    $$("[data-dock] [data-part]").forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.part === state.part))
    );
  }

  // Najniższa cena części dla modelu, do etykiet na telefonie 3D.
  function fromPrice(id) {
    const item = current();
    const part = PART_BY_ID[id];
    if (!part) return "";
    if (!part.keys.length) return "diagnoza gratis";
    const items = item ? [item] : CENNIK;
    const amounts = items.flatMap((m) => part.keys.map((key) => priceOf(m, key))).filter(Boolean).map((p) => p.amount);
    return amounts.length ? `od ${zl(Math.min(...amounts))}` : "";
  }

  // ----------------------------------------------------------------- cennik

  const FILTERS = [
    { id: "all", name: "Wszystkie naprawy" },
    ...PARTS.filter((p) => p.keys.length).map((p) => ({ id: p.id, name: p.name }))
  ];

  const filterBar = $("[data-filters]");
  const priceBody = $("[data-price-body]");

  function renderPriceSection() {
    const item = current();
    filterBar.innerHTML = FILTERS.map(
      (f) => `<button type="button" class="chip" data-filter="${f.id}" aria-pressed="${f.id === state.filter}">${f.name}</button>`
    ).join("");

    if (!item) {
      const popular = ["iPhone 17", "iPhone 16", "iPhone 15", "iPhone 14", "iPhone 13", "iPhone 12", "iPhone 11"];
      priceBody.innerHTML = `
        <div class="empty-state">
          <p><strong>Wybierz swój model, żeby zobaczyć ceny.</strong> Najczęściej naprawiane:</p>
          <div class="chips">${popular.map((m) => `<button type="button" class="chip" data-popular="${m}">${m}</button>`).join("")}</div>
        </div>`;
      return;
    }

    const groups = PARTS.filter((p) => p.keys.length && (state.filter === "all" || p.id === state.filter));
    priceBody.innerHTML = `
      <h3 class="price-model">${escapeHtml(item.model)}</h3>
      ${groups
        .map((part) => {
          const rows = part.keys.map((key) => priceRow(item, key)).join("");
          if (!rows) return "";
          return `<section class="price-group"><h4>${part.title}</h4>${part.tip ? `<p class="advice">${part.tip}</p>` : ""}<ul class="price-rows">${rows}</ul></section>`;
        })
        .join("")}`;
  }

  // ----------------------------------------------------------------- wycena

  const basketBar = $("[data-basket]");

  function basketMessage() {
    const item = current();
    const lines = [...state.basket].map((key) => `- ${SHORT_NAMES[key]}: ${zl(priceOf(item, key).amount)}`);
    const total = [...state.basket].reduce((sum, key) => sum + priceOf(item, key).amount, 0);
    return `Dzień dobry, chcę umówić naprawę.\nModel: ${item.model}\n${lines.join("\n")}\nRazem według cennika: ${zl(total)}\nMiejscowość: `;
  }

  function renderBasket() {
    const item = current();
    const count = state.basket.size;
    basketBar.hidden = !(item && count);
    document.body.classList.toggle("has-basket", !basketBar.hidden);
    if (basketBar.hidden) return;
    const total = [...state.basket].reduce((sum, key) => sum + priceOf(item, key).amount, 0);
    const word = count === 1 ? "naprawa" : count < 5 ? "naprawy" : "napraw";
    $("[data-basket-summary]", basketBar).innerHTML = `<span>${escapeHtml(item.model)}, ${count} ${word}</span><strong>${zl(total)}</strong>`;
    $("[data-basket-send]", basketBar).href = `https://wa.me/${PHONE}?text=${encodeURIComponent(basketMessage())}`;
  }

  // ----------------------------------------------------------------- całość

  const pickers = $$("[data-picker]").map(createPicker);

  function renderAll() {
    pickerOpen = false;
    pickers.forEach((p) => p.render());
    renderPanel();
    renderPriceSection();
    renderBasket();
    const formModel = $("[data-form-model]");
    if (formModel && state.model) formModel.value = state.model;
    $$("[data-from]").forEach((element) => (element.textContent = fromPrice(element.dataset.from)));
    document.dispatchEvent(new CustomEvent("mi:model", { detail: { model: state.model } }));
  }

  document.addEventListener("click", (event) => {
    const part = event.target.closest("[data-part]");
    if (part) {
      openPart(part.dataset.part, part.closest("[data-dock]") ? "dock" : "link");
      return;
    }
    const tab = event.target.closest("[data-tab]");
    if (tab) {
      state.tab = tab.dataset.tab;
      renderPanel();
      if (state.tab === "diy") track("diy_opened", { part: state.part });
      return;
    }
    const add = event.target.closest("[data-add]");
    if (add) {
      const key = add.dataset.add;
      const inPanel = panel.contains(add);
      if (state.basket.has(key)) {
        state.basket.delete(key);
      } else {
        // W obrębie jednej naprawy (np. trzy rodzaje baterii) wybieramy jeden wariant.
        const group = SERVICE_BY_KEY[key].naprawa;
        [...state.basket].forEach((other) => {
          if (SERVICE_BY_KEY[other].naprawa === group) state.basket.delete(other);
        });
        state.basket.add(key);
        track("repair_added", { service: key, model: state.model });
      }
      renderPanel();
      renderPriceSection();
      renderBasket();
      const again = $(`[data-add="${key}"]`, inPanel ? panel : priceBody);
      if (again) again.focus({ preventScroll: true });
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      state.filter = filter.dataset.filter;
      renderPriceSection();
      $(`[data-filter="${state.filter}"]`).focus({ preventScroll: true });
      return;
    }
    const popular = event.target.closest("[data-popular]");
    if (popular) {
      setModel(popular.dataset.popular, "popular");
      return;
    }
    if (event.target.closest("[data-change-model]")) {
      pickerOpen = true;
      renderPanel();
      $("input", panelPicker).focus();
      return;
    }
    if (event.target.closest("[data-panel-close]")) {
      closePanel();
      return;
    }
    if (event.target.closest("[data-panel-full]")) {
      state.filter = "all";
      renderPriceSection();
      closePanel(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanel();
  });

  // Panel należy do sekcji hero: znika, gdy klient przewinie dalej.
  const hero = $("[data-hero]");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) closePanel(false);
    }).observe(hero);
  }

  // Menu mobilne
  const navToggle = $("[data-nav-toggle]");
  const nav = $("[data-nav]");
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  // Formularz: bez serwera, wysyła opis przez WhatsApp klienta.
  const form = $("[data-contact-form]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const message = [
      "Dzień dobry, proszę o wycenę naprawy.",
      data.get("imie") && `Imię: ${data.get("imie")}`,
      data.get("model") && `Model: ${data.get("model")}`,
      data.get("miejsce") && `Miejscowość: ${data.get("miejsce")}`,
      `Usterka: ${data.get("usterka")}`
    ].filter(Boolean).join("\n");
    track("contact_form_submitted");
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    $("[data-form-status]").textContent = "Otwieramy WhatsApp z gotową wiadomością. Wyślij ją, żeby do nas dotarła.";
  });

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-track]");
    if (target) track(target.dataset.track);
  });

  window.MI = { fromPrice, parts: PARTS.map(({ id, name }) => ({ id, name })) };

  let initial = null;
  const fromUrl = new URLSearchParams(window.location.search).get("model");
  if (fromUrl && findModel(fromUrl)) {
    initial = fromUrl;
  } else {
    try {
      initial = localStorage.getItem("mi-model");
    } catch (error) {
      initial = null;
    }
  }
  if (initial && findModel(initial)) state.model = initial;
  renderAll();
})();
