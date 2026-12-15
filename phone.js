// Animacja hero na zdjęciach: telefon obraca się (sekwencja klatek), po czym
// rozkłada na części (osobne wycinki zdjęcia). Bez bibliotek. Bez JavaScriptu
// widać po prostu rozłożony telefon.
(() => {
  "use strict";

  const hero = document.querySelector("[data-hero]");
  const rig = document.querySelector("[data-rig]");
  if (!hero || !rig) return;

  const canvas = rig.querySelector("[data-turn]");
  const replay = document.querySelector("[data-replay]");
  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COUNT = Number(canvas.dataset.frames);
  const TURN_MS = 5000; // obrót od tyłu do przodu
  const EXPLODE_AT = 0.86; // rozkładanie rusza, zanim obrót się skończy
  const VERSION = "3"; // zmień po podmianie klatek, żeby przeglądarki pobrały nowe
  // Kąt telefonu w każdej klatce (stopnie): mały = przód, duży = tył.
  // Dzięki temu obrót ma równą prędkość, choć film jej nie miał.
  const ANGLES = [38.1, 38.3, 38.5, 38.8, 39.1, 39.5, 40.0, 40.6, 41.2, 41.8, 42.5, 43.2, 44.0, 44.9, 45.8, 46.8, 47.8, 48.9, 50.0, 51.2, 52.4, 53.6, 54.9, 56.3, 57.6, 59.0, 60.4, 61.9, 63.3, 64.9, 66.4, 68.0, 69.5, 71.1, 72.7, 74.3, 76.0, 77.6, 79.2, 80.7, 82.2, 83.7, 85.0, 86.4, 87.7, 89.1, 90.4, 91.7, 93.0, 94.3, 95.5, 96.9, 98.2, 99.6, 101.1, 102.6, 104.1, 105.6, 107.0, 108.5, 110.0, 111.4, 112.9, 114.3, 115.7, 117.2, 118.6, 120.0, 121.5, 122.9, 124.3, 125.8, 127.2, 128.7, 130.1, 131.5, 132.9, 134.3, 135.7, 137.1, 138.5, 139.8, 141.2, 142.5, 143.7, 145.0, 146.3, 147.5, 148.8, 150.0, 151.3, 152.6, 153.9, 155.2, 156.4, 157.6, 158.9, 160.4, 161.9, 163.3, 164.6, 165.7, 166.8, 167.8, 168.7, 169.5, 170.1, 170.8, 171.3];

  // ---------------------------------------------------------------- etykiety

  const labels = [...rig.querySelectorAll(".part-label")];
  function labelPrices() {
    labels.forEach((label) => {
      label.querySelector("small").textContent = window.MI.fromPrice(label.dataset.part);
    });
  }
  labelPrices();
  document.addEventListener("mi:model", labelPrices);

  // ------------------------------------------------------------------- obrót

  const frames = [];
  let current = 0;
  let loaded = false;

  function loadFrame(i) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        frames[i] = image;
        // Pierwsza klatka pokazuje się od razu, bez czekania na resztę.
        if (i === COUNT - 1 && !loaded) draw(i);
        resolve();
      };
      image.onerror = reject;
      image.src = `assets/hero/turn/${String(i).padStart(3, "0")}.webp?v=${VERSION}`;
    });
  }

  // Najpierw co druga klatka (obrót może już ruszyć), reszta dociąga się w tle.
  function load() {
    const indexes = Array.from({ length: COUNT }, (_, i) => i);
    const first = indexes.filter((i) => i % 2 === 0 || i === COUNT - 1);
    return Promise.all(first.map(loadFrame)).then(() => {
      indexes.filter((i) => !first.includes(i)).forEach((i) => loadFrame(i).catch(() => {}));
    });
  }

  // position może być ułamkiem: dwie sąsiednie klatki przenikają się,
  // więc ruch jest płynny także między klatkami.
  function draw(position) {
    current = Math.min(COUNT - 1, Math.max(0, position));
    let index = Math.floor(current);
    if (!frames[index]) index -= index % 2; // nieparzyste mogą jeszcze się ładować
    const next = frames[index + 1];
    const mix = current - Math.floor(current);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = 1;
    context.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
    if (next && mix > 0.02) {
      context.globalAlpha = mix;
      context.drawImage(next, 0, 0, canvas.width, canvas.height);
      context.globalAlpha = 1;
    }
  }

  // Klatka (z ułamkiem) odpowiadająca podanemu kątowi.
  function frameAt(angle) {
    let i = 1;
    while (i < ANGLES.length - 1 && ANGLES[i] < angle) i += 1;
    return i - 1 + (angle - ANGLES[i - 1]) / (ANGLES[i] - ANGLES[i - 1]);
  }

  // Łagodny start i miękkie wyhamowanie.
  function ease(t) {
    return 0.5 - 0.5 * Math.cos(Math.PI * t);
  }

  // Od tyłu do przodu, w jedną stronę. onNearEnd uruchamia rozkładanie w ruchu.
  let spinId = 0;
  function spin(onNearEnd) {
    const id = ++spinId;
    const from = ANGLES[ANGLES.length - 1];
    const to = ANGLES[0];
    let start = null;
    let fired = false;
    const step = (now) => {
      if (id !== spinId) return;
      start ??= now;
      const t = Math.min(1, (now - start) / TURN_MS);
      draw(frameAt(from + (to - from) * ease(t)));
      if (!fired && t >= EXPLODE_AT) {
        fired = true;
        onNearEnd();
      }
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ------------------------------------------------------------------- stany

  // "whole": złożony telefon (klatki), "stacked": części ułożone w jednym
  // miejscu, "open": rozłożone i klikalne.
  function setState(state) {
    rig.dataset.state = state;
    replay.textContent = state === "open" ? "Złóż telefon" : "Rozłóż na części";
  }

  // Obraz z filmu jedzie na miejsce ekranu i przenika w niego (CSS), bez pauzy.
  function explode() {
    if (rig.dataset.state !== "open") setState("open");
  }

  function assemble() {
    spinId += 1;
    draw(0);
    setState("stacked");
    window.setTimeout(() => {
      if (rig.dataset.state === "stacked") setState("whole");
    }, 2400);
  }

  function intro() {
    setState("whole");
    draw(COUNT - 1);
    rig.classList.add("is-entering");
    spin(explode); // spin() dalej rysuje, gdy części już się rozsuwają
  }

  replay.addEventListener("click", () => {
    if (rig.dataset.state === "open") assemble();
    else {
      spinId += 1;
      explode();
    }
  });

  // Złożony telefon można obracać palcem lub myszą; kliknięcie go rozkłada.
  let drag = null;
  let moved = 0;
  canvas.addEventListener("pointerdown", (event) => {
    spinId += 1;
    drag = { x: event.clientX, frame: current };
    moved = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    moved = Math.max(moved, Math.abs(dx));
    draw(drag.frame - (dx / 320) * (COUNT - 1)); // 320 px = od przodu do tyłu
  });
  canvas.addEventListener("pointerup", () => {
    drag = null;
    if (moved < 6) {
      spinId += 1;
      explode();
    }
  });
  canvas.addEventListener("pointercancel", () => (drag = null));

  document.addEventListener("mi:active", (event) => {
    const id = event.detail.id;
    if (id) {
      rig.dataset.active = id;
      if (loaded) {
        spinId += 1;
        explode();
      }
    } else {
      delete rig.dataset.active;
    }
  });

  if (reducedMotion) {
    setState("open");
  } else {
    setState("whole");
  }
  load()
    .then(() => {
      loaded = true;
      replay.hidden = false;
      rig.classList.add("is-ready");
      if (reducedMotion) draw(0);
      else if (!rig.dataset.active) intro();
      else explode();
    })
    .catch(() => {
      // Klatki się nie wczytały: pokazujemy rozłożone części.
      setState("open");
    });
})();
