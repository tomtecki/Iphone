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
  const TURN_MS = 3200;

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

  function load() {
    return Promise.all(
      Array.from({ length: COUNT }, (_, i) => {
        return new Promise((resolve, reject) => {
          const image = new Image();
          // Pierwsza klatka pokazuje się od razu, bez czekania na resztę.
          image.onload = () => {
            if (i === 0 && !loaded) draw(0);
            resolve();
          };
          image.onerror = reject;
          image.src = `assets/hero/turn/${String(i).padStart(2, "0")}.webp`;
          frames[i] = image;
        });
      })
    );
  }

  function draw(index) {
    current = ((index % COUNT) + COUNT) % COUNT;
    const image = frames[current];
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  }

  let spinId = 0;
  function spin() {
    const id = ++spinId;
    return new Promise((resolve) => {
      let start = null;
      const step = (now) => {
        if (id !== spinId) return resolve(false);
        start ??= now;
        const t = Math.min(1, (now - start) / TURN_MS);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        draw(Math.round(eased * (COUNT - 1)));
        if (t < 1) requestAnimationFrame(step);
        else resolve(true);
      };
      requestAnimationFrame(step);
    });
  }

  // ------------------------------------------------------------------- stany

  // "whole": złożony telefon (klatki), "stacked": części ułożone w jednym
  // miejscu, "open": rozłożone i klikalne.
  function setState(state) {
    rig.dataset.state = state;
    replay.textContent = state === "open" ? "Złóż telefon" : "Rozłóż na części";
  }

  function explode() {
    spinId += 1;
    if (rig.dataset.state === "open") return;
    setState("stacked");
    // Dwie klatki przeglądarki, żeby przejście ruszyło ze stanu złożonego.
    requestAnimationFrame(() => requestAnimationFrame(() => setState("open")));
  }

  function assemble() {
    setState("stacked");
    window.setTimeout(() => {
      if (rig.dataset.state !== "stacked") return;
      draw(0);
      setState("whole");
    }, 950);
  }

  async function intro() {
    setState("whole");
    draw(0);
    rig.classList.add("is-entering");
    if (await spin()) explode();
  }

  replay.addEventListener("click", () => {
    if (rig.dataset.state === "open") assemble();
    else explode();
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
    draw(drag.frame + Math.round(dx / 5));
  });
  canvas.addEventListener("pointerup", () => {
    drag = null;
    if (moved < 6) explode();
  });
  canvas.addEventListener("pointercancel", () => (drag = null));

  document.addEventListener("mi:active", (event) => {
    const id = event.detail.id;
    if (id) {
      rig.dataset.active = id;
      if (loaded) explode();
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
