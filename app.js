// Logika strony głównej: wybór modelu, panel części, cennik i wycena na
// WhatsApp. Ceny: cennik.js. Porady „sprawdź sam”: porady.js.
// Animację hero obsługuje phone.js (komunikacja przez zdarzenia "mi:*").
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
      porady: ["screen"], exclusive: true,
      name: "Ekran",
      title: "Wyświetlacz i szyba",
      intro: "Pęknięta szyba, pasy albo dotyk, który nie słucha. Przywrócimy mu gładką twarz.",
      keys: ["wyswietlaczZamiennik", "wyswietlaczOled", "wyswietlaczOryginalny", "szybaWyswietlacza"]
    },
    {
      id: "battery",
      porady: ["battery"], exclusive: true,
      name: "Bateria",
      title: "Bateria",
      intro: "Krótko trzyma, sam się wyłącza albo się grzeje. Pora dać mu nowe siły.",
      keys: ["bateriaZamiennik", "bateriaProgramowalna", "bateriaOryginalna"]
    },
    {
      id: "back",
      porady: ["back"],
      name: "Tylna klapka",
      title: "Szkło tylne (klapka)",
      intro: "Wymieniamy samo szkło z ramką wyspy aparatów, boki zostają. Po upadku nie będzie śladu na plecach.",
      keys: ["szybaTylna"]
    },
    {
      id: "camera",
      porady: ["camera"],
      name: "Aparat",
      title: "Aparaty i szkło obiektywu",
      intro: "Nieostre zdjęcia, drżący obraz albo pęknięte oczko. Twoje wspomnienia znów mają być ostre.",
      keys: ["kameraTylna", "szkloAparatu", "kameraPrzednia"]
    },
    {
      id: "charging",
      porady: ["charging"],
      name: "Ładowanie",
      title: "Gniazdo ładowania i mikrofon",
      intro: "Czyścimy i diagnozujemy złącze, sprawdzamy kabel, taśmę ładowania oraz objawy związane z wolnym lub przerywanym ładowaniem.",
      keys: ["gniazdoLadowania"],
      extra: [{ name: "Regeneracja gniazda ładowania", text: "Gdy złącze jest zużyte, ale nie zniszczone, często wystarczy regeneracja zamiast wymiany." }],
      tip: "Jeśli telefon ładuje po dociśnięciu kabla, często wystarczy regeneracja za około połowę ceny wymiany."
    },
    {
      id: "speaker",
      porady: ["speaker"],
      name: "Głośniki",
      title: "Głośniki",
      intro: "Cicho, trzeszczy albo cisza w słuchawce. Pomożemy Wam znów się usłyszeć.",
      keys: ["regeneracjaGlosnikow", "glosnikGorny", "glosnikDolny"],
      extra: [{ name: "Regeneracja głośnika górnego", text: "Gdy rozmówca słabo Cię słyszy lub w słuchawce trzeszczy, zwykle wystarczy regeneracja i nowa siatka." }],
      tip: "Gdy głośnik gra cicho, brzęczy lub trzeszczy, zwykle wystarczy regeneracja i nowa siatka."
    },
    {
      id: "board",
      porady: ["water", "network"],
      name: "Płyta główna",
      title: "Płyta główna, zalanie, sieć",
      intro: "Po zalaniu otwieramy telefon, oceniamy ślady cieczy i informujemy, co trzeba naprawiać. Nie obiecujemy cudów, tylko rzetelną ocenę.",
      keys: []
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
    glosnikGorny: "Głośnik górny (przy uchu)",
    glosnikDolny: "Głośnik dolny (głośnomówiący/muzyka)",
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
        return "Część nowa lub używana, termin potwierdzimy przy wycenie. Używana pokaże się w historii serwisu jako „USED”.";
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
    group: "screen", // część wybrana w cenniku
    advice: { panel: null, pricing: null },
    checked: new Set(), // odhaczone kroki „sprawdź sam”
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
    if (!item) return;
    if (state.model === name) {
      renderAll();
      return;
    }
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
    let shownModel = null;

    const modelButton = (item, label) =>
      `<button type="button" class="chip" data-model="${escapeHtml(item.model)}" aria-pressed="${item.model === state.model}">${escapeHtml(label)}</button>`;

    function render() {
      if (state.model !== shownModel) {
        shownModel = state.model;
        openGeneration = current()?.generation ?? openGeneration;
      }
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

  // Usługi bez ceny w cenniku: cenę podajemy po diagnozie.
  const extraRows = (part) =>
    (part.extra || [])
      .map(
        (e) => `
      <li class="price-row">
        <div class="price-row-main"><strong>${e.name}</strong><p>${e.text}</p><span class="time">cena po darmowej diagnozie</span></div>
        <div class="price-row-side"><a class="add" href="tel:+${PHONE}" data-track="phone_regeneration">Zadzwoń</a></div>
      </li>`
      )
      .join("");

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
    const rows = part.keys.map((key) => priceRow(item, key)).join("") + extraRows(part);
    if (!rows) return `<p class="quote-only">Dla tego modelu wycenimy naprawę telefonicznie: <a href="tel:+${PHONE}">570 222 345</a>.</p>`;
    return `${part.tip ? `<p class="advice">${part.tip}</p>` : ""}<ul class="price-rows">${rows}</ul>`;
  }

  function resetInfo(item) {
    if (!item) return { label: "iPhone 8 i nowszy", text: RESTART.nowe };
    if (/SE \(2016\)|5s|iPhone 6/.test(item.model)) return { label: item.model, text: RESTART.starsze };
    if (series(item) === 7) return { label: item.model, text: RESTART.siodemka };
    return { label: item.model, text: RESTART.nowe };
  }

  // Ten sam widok porad w panelu przy telefonie i w cenniku.
  function adviceView(part, place) {
    const key = part.porady.includes(state.advice[place]) ? state.advice[place] : part.porady[0];
    const porada = PORADY[key];
    const reset = resetInfo(current());
    const switcher =
      part.porady.length > 1
        ? `<div class="chips advice-switch" role="group" aria-label="Rodzaj problemu">${part.porady
            .map((k) => `<button type="button" class="chip" data-advice="${k}" data-place="${place}" aria-pressed="${k === key}">${PORADY[k].nazwa}</button>`)
            .join("")}</div>`
        : "";
    const steps = porada.kroki
      .map((step, i) => {
        const id = `${key}-${i}`;
        return `<li><label><input type="checkbox" data-check="${id}"${state.checked.has(id) ? " checked" : ""}><span>${step}</span></label></li>`;
      })
      .join("");
    return `
      ${switcher}
      <ol class="check-steps">${steps}</ol>
      <details class="reset"${key === "screen" ? " open" : ""}>
        <summary>Jak zrobić twardy reset (${escapeHtml(reset.label)})</summary>
        <p>${reset.text} Nie musisz się martwić o dane i zawartość. Wszystko zostaje na telefonie!</p>
      </details>
      <h5>Co oznacza wynik</h5>
      <dl class="outcomes">${porada.wyniki.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
      <div class="advice-limits">
        <div class="dont-box"><h5>Czego nie robić</h5><ul>${porada.nieRob.map((d) => `<li>${d}</li>`).join("")}</ul></div>
        <div class="call-when"><h5>Kiedy zadzwonić</h5><p>${porada.zadzwon}</p>
          <a class="btn btn-primary" href="tel:+${PHONE}" data-track="phone_diy">Zadzwoń: 570 222 345</a></div>
      </div>
      <p class="fineprint"><a href="${porada.poradnik}">Pełny poradnik</a>. Kroki wykonujesz na własną odpowiedzialność; nie otwieraj telefonu.</p>`;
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
      panelBody.innerHTML = adviceView(part, "panel");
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
    track("part_opened", { part: id, source, model: state.model || "unknown" });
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
    return amounts.length ? `od ${zl(Math.min(...amounts))}` : "zadzwoń";
  }

  // ----------------------------------------------------------------- cennik

  const tiles = $("[data-tiles]");
  const priceBody = $("[data-price-body]");
  const quote = $("[data-quote]");
  const chosenBar = $("[data-chosen]");
  const modelStep = $("[data-step-model]");
  let changingModel = false;

  const CARD_NAMES = {
    wyswietlaczZamiennik: "Zamiennik Incell",
    wyswietlaczOled: "OLED",
    wyswietlaczOryginalny: "Oryginalny",
    szybaWyswietlacza: "Sama szyba",
    bateriaZamiennik: "Zamiennik",
    bateriaProgramowalna: "Programowalna",
    bateriaOryginalna: "Oryginalna Apple"
  };

  function cheapest(items, key) {
    const amounts = items.map((m) => priceOf(m, key)).filter(Boolean).map((p) => p.amount);
    return amounts.length ? Math.min(...amounts) : null;
  }

  function optionCard(part, item, key) {
    const price = item ? priceOf(item, key) : null;
    const from = item ? null : cheapest(CENNIK, key);
    if (item && !price) return "";
    const chosen = state.basket.has(key);
    const name = CARD_NAMES[key] || SHORT_NAMES[key];
    const text = item ? note(item, key) : "";
    const tag = key === "bateriaZamiennik" ? '<span class="tag">Nasza rada</span>' : "";
    return `
      <li class="option${chosen ? " is-chosen" : ""}">
        <div class="option-head"><h4>${name}</h4>${tag}</div>
        <p class="option-price">${item ? zl(price.amount) : `<small>od</small> ${zl(from)}`}</p>
        ${item ? `<span class="time${price.time === CZAS_STANDARD ? " time-now" : ""}">${price.time}</span>` : ""}
        ${text ? `<p class="option-note">${text}</p>` : ""}
        ${
          item
            ? `<button type="button" class="option-add" data-add="${key}" aria-pressed="${chosen}" aria-label="${chosen ? "Usuń z wyceny" : "Dodaj do wyceny"}: ${SHORT_NAMES[key]}">${chosen ? "✓ W wycenie" : "Dodaj do wyceny"}</button>`
            : `<button type="button" class="option-add" data-model-change>Wybierz model</button>`
        }
      </li>`;
  }

  function detailView(part, item) {
    let options;
    if (!part.keys.length) {
      options = `
        <div class="quote-only">
          <p class="option-price">Darmowa diagnoza</p>
          <p>Wycenę dostajesz po sprawdzeniu telefonu i nic nie płacisz, jeśli się nie zdecydujesz. Naprawa układu sieciowego trwa zwykle 3–5 dni roboczych, nie zawsze się udaje i niesie ryzyko, że telefon przestanie działać. Mówimy o tym przed rozpoczęciem, a za nieudaną próbę nie pobieramy opłaty.</p>
          <a class="btn btn-primary" href="tel:+${PHONE}" data-track="phone_part_board">Zadzwoń: 570 222 345</a>
        </div>`;
    } else {
      const cards = part.keys.map((key) => optionCard(part, item, key)).join("") +
        (part.extra || [])
          .map(
            (e) => `<li class="option"><div class="option-head"><h4>${e.name}</h4></div><p class="option-price"><small>cena</small> po diagnozie</p><p class="option-note">${e.text}</p><a class="option-add" href="tel:+${PHONE}" data-track="phone_regeneration">Zadzwoń</a></li>`
          )
          .join("");
      options = cards
        ? `${!item ? '<p class="pick-first">Ceny zależą od modelu. <button type="button" data-model-change>Wybierz swój</button>, żeby zobaczyć dokładne kwoty.</p>' : ""}
           ${part.exclusive && item ? '<p class="pick-one">Porównaj i wybierz jeden wariant.</p>' : ""}
           <ul class="options">${cards}</ul>`
        : `<p class="quote-only">Dla tego modelu wycenimy naprawę telefonicznie: <a href="tel:+${PHONE}">570 222 345</a>.</p>`;
    }
    return `
      <header class="detail-head"><h3>${part.title}</h3><p>${part.intro}</p></header>
      ${part.tip ? `<p class="advice">${part.tip}</p>` : ""}
      ${options}
      <section class="selfcheck" aria-label="Sprawdź sam">
        <h4>Pierwsza pomoc, zanim przyjedziemy</h4>
        <p class="selfcheck-lead">Kilka minut, bez otwierania telefonu. Czasem to wystarczy, a jeśli nie, jesteśmy pod telefonem.</p>
        ${adviceView(part, "pricing")}
      </section>`;
  }

  function quoteView(item) {
    const keys = item ? [...state.basket] : [];
    const total = keys.reduce((sum, key) => sum + priceOf(item, key).amount, 0);
    const perks = `<ul class="quote-perks"><li>Darmowy dojazd: Rybnik +30 km</li><li>Darmowy telefon zastępczy, gdy zabieramy Twój</li><li>Zaczynamy dopiero po Twojej akceptacji ceny</li></ul>`;
    if (!keys.length) {
      return `<h3 id="quote-title">Plan naprawy</h3>
        <p class="quote-empty">${item ? "Dodaj naprawę, a ułożymy plan leczenia." : "Wybierz model i dolegliwość, a ułożymy plan leczenia."}</p>
        ${perks}
        <a class="btn btn-light" href="tel:+${PHONE}" data-track="phone_quote">Wolę zadzwonić</a>`;
    }
    return `<h3 id="quote-title">Plan naprawy</h3>
      <p class="quote-model">${escapeHtml(item.model)}</p>
      <ul class="quote-lines">${keys
        .map((key) => `<li><span>${SHORT_NAMES[key]}</span><b>${zl(priceOf(item, key).amount)}</b><button type="button" data-add="${key}" aria-label="Usuń: ${SHORT_NAMES[key]}">✕</button></li>`)
        .join("")}</ul>
      <p class="quote-total"><span>Razem</span><strong>${zl(total)}</strong></p>
      <a class="btn btn-primary" href="https://wa.me/${PHONE}?text=${encodeURIComponent(basketMessage())}" target="_blank" rel="noopener" data-track="whatsapp_quote">Wyślij na WhatsApp</a>
      <a class="btn btn-light" href="tel:+${PHONE}" data-track="phone_quote">Zadzwoń: 570 222 345</a>
      ${perks}`;
  }

  function renderPriceSection() {
    const item = current();
    const part = PART_BY_ID[state.group];

    const collapsed = Boolean(item) && !changingModel;
    modelStep.classList.toggle("is-done", collapsed);
    chosenBar.hidden = !collapsed;
    if (item) $("[data-chosen-name]").textContent = item.model;

    tiles.innerHTML = PARTS.map((p) => {
      const selected = [...state.basket].some((key) => p.keys.includes(key));
      return `<button type="button" role="tab" class="tile" data-tile="${p.id}" aria-selected="${p.id === state.group}">
          <img src="assets/hero/${p.id}.webp?v=18" alt="" loading="lazy">
          <strong>${p.name}</strong><span>${fromPrice(p.id)}</span>
          ${selected ? '<i aria-label="w wycenie">✓</i>' : ""}
        </button>`;
    }).join("");

    priceBody.innerHTML = detailView(part, item);
    quote.innerHTML = quoteView(item);
  }

  function showModelPicker() {
    changingModel = true;
    renderPriceSection();
    const input = $('[data-picker="cennik"] input');
    input.focus({ preventScroll: true });
    modelStep.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goToPart(id) {
    state.group = id;
    closePanel(false);
    renderPriceSection();
    $("#cennik .flow-parts").scrollIntoView({ behavior: "smooth", block: "start" });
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
    changingModel = false;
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
    const tile = event.target.closest("[data-tile]");
    if (tile) {
      state.group = tile.dataset.tile;
      renderPriceSection();
      $(`[data-tile="${state.group}"]`).focus({ preventScroll: true });
      track("price_part_selected", { part: state.group, model: state.model || "unknown" });
      return;
    }
    const goto = event.target.closest("[data-goto]");
    if (goto) {
      goToPart(goto.dataset.goto);
      return;
    }
    if (event.target.closest("[data-model-change]")) {
      showModelPicker();
      return;
    }
    const advice = event.target.closest("[data-advice]");
    if (advice) {
      const place = advice.dataset.place;
      state.advice[place] = advice.dataset.advice;
      if (place === "panel") renderPanel();
      else renderPriceSection();
      return;
    }
    const add = event.target.closest("[data-add]");
    if (add) {
      const key = add.dataset.add;
      const container = panel.contains(add) ? panel : quote.contains(add) ? quote : priceBody;
      if (state.basket.has(key)) {
        state.basket.delete(key);
      } else {
        // Warianty tej samej części (np. trzy baterie) wykluczają się nawzajem.
        const part = PARTS.find((p) => p.keys.includes(key));
        [...state.basket].forEach((other) => {
          const sameService = SERVICE_BY_KEY[other].naprawa === SERVICE_BY_KEY[key].naprawa;
          if (sameService || (part.exclusive && part.keys.includes(other))) state.basket.delete(other);
        });
        state.basket.add(key);
        track("repair_added", { service: key, model: state.model || "unknown" });
      }
      renderPanel();
      renderPriceSection();
      renderBasket();
      const again = $(`[data-add="${key}"]`, container);
      if (again) again.focus({ preventScroll: true });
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
      state.group = state.part;
      renderPriceSection();
      closePanel(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanel();
  });

  document.addEventListener("change", (event) => {
    const box = event.target.closest("[data-check]");
    if (!box) return;
    if (box.checked) state.checked.add(box.dataset.check);
    else state.checked.delete(box.dataset.check);
  });

  // Gdy widać cennik z boczną wyceną, pływający pasek nie jest potrzebny.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => document.body.classList.toggle("in-pricing", entry.isIntersecting), {
      rootMargin: "-20% 0px -30% 0px"
    }).observe($("#cennik"));
  }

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
      "Dzień dobry, mój iPhone potrzebuje pomocy. Proszę o wycenę.",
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
    if (target) {\n      track(target.dataset.track, {\n        model: state.model || "unknown",\n        label: target.textContent.trim(),\n        href: target.getAttribute("href") || ""\n      });\n    }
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
