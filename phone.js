// Animacja hero na zdjęciach. Telefon obraca się bez przerwy (łagodne
// kołysanie tam i z powrotem), a gdy ktoś zacznie przewijać, ustawia się
// przodem i rozkłada na części wraz z przewijaniem (na komputerze hero
// „przykleja się” na czas przewijania). Bez JavaScriptu widać po prostu
// rozłożony telefon.
(() => {
  "use strict";

  const hero = document.querySelector("[data-hero]");
  const rig = document.querySelector("[data-rig]");
  if (!hero || !rig) return;

  const wrapper = document.querySelector("[data-hero-scroll]");
  const canvas = rig.querySelector("[data-turn]");
  const replay = document.querySelector("[data-replay]");
  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = window.matchMedia("(min-width: 961px)");
  const COUNT = Number(canvas.dataset.frames);
  const SWAY_S = 11; // pełny cykl kołysania: tył, przód, tył
  const PIN_VH = 1.3; // ile ekranów przewijania trwa rozkładanie (komputer)
  const MOBILE_VH = 0.55; // jak wysoko trzeba przewinąć na telefonie
  const VERSION = "4"; // zmień po podmianie klatek, żeby przeglądarki pobrały nowe
  // Kąt telefonu w każdej klatce (stopnie): mały = przód, duży = tył.
  // Dzięki temu obrót ma równą prędkość, choć film jej nie miał.
  const ANGLES = [23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.6, 23.7, 24.0, 24.5, 25.1, 25.9, 26.8, 27.8, 28.9, 30.0, 31.2, 32.5, 33.8, 35.1, 36.5, 38.0, 39.4, 40.9, 42.4, 43.9, 45.4, 46.9, 48.5, 50.0, 51.5, 53.1, 54.7, 56.2, 57.8, 59.4, 61.0, 62.6, 64.2, 65.8, 67.4, 69.0, 70.6, 72.2, 73.9, 75.7, 77.5, 79.5, 81.7, 84.0, 86.3, 88.6, 90.8, 93.0, 95.1, 97.1, 99.0, 100.7, 102.4, 104.0, 105.6, 107.1, 108.6, 110.0, 111.4, 112.8, 114.2, 115.5, 116.9, 118.2, 119.5, 120.8, 122.2, 123.5, 124.9, 126.2, 127.6, 129.0, 130.4, 131.7, 133.1, 134.4, 135.8, 137.1, 138.4, 139.8, 141.1, 142.4, 143.8, 145.1, 146.5, 147.8, 149.1, 150.4, 151.6, 152.9, 154.2, 155.4, 156.6, 157.8, 159.0, 160.2, 161.3, 162.5, 163.5, 164.5, 165.5, 166.4, 167.3, 168.1, 168.8, 169.4, 169.9, 170.2, 170.5, 170.6, 170.7];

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

  // position może być ułamkiem: dwie sąsiednie klatki przenikają się.
  function draw(position) {
    current = Math.min(COUNT - 1, Math.max(0, position));
    let index = Math.floor(current);
    if (!frames[index]) index -= index % 2; // nieparzyste mogą jeszcze się ładować
    if (!frames[index]) return;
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

  // Kąt kołysania: płynny sinus od tyłu do przodu i z powrotem, więc ruch nie
  // ma zatrzymań ani skoków. phase rośnie z czasem.
  const BACK = ANGLES[ANGLES.length - 1];
  const FRONT = ANGLES[0];
  let phase = 0; // 0 = tył
  const swayAngle = (p) => BACK + (FRONT - BACK) * (0.5 - 0.5 * Math.cos(p));

  // ------------------------------------------------- rozkładanie od przewijania

  // e: 0 = telefon złożony, 1 = rozłożony. CSS (--e na .rig) układa części.
  let shown = reducedMotion ? 1 : 0;
  let target = shown;
  let running = false;
  let lastTime = 0;

  function pinDistance() {
    return Math.max(1, wrapper.offsetHeight - hero.offsetHeight);
  }

  const track = document.querySelector("[data-stage-track]");
  function mobileDistance() {
    return Math.max(1, track.offsetHeight - track.firstElementChild.offsetHeight);
  }

  function scrollProgress() {
    if (desktop.matches && wrapper) {
      const header = document.querySelector(".header");
      const top = wrapper.getBoundingClientRect().top - (header ? header.offsetHeight : 0);
      return Math.min(1, Math.max(0, -top / pinDistance()));
    }
    // Telefon: pasek ze sceną przykleja się pod nagłówkiem, a rozkładanie trwa, dopóki jest przyklejony.
    if (track) {
      const header = document.querySelector(".header");
      const top = track.getBoundingClientRect().top - ((header ? header.offsetHeight : 0) + 8);
      return Math.min(1, Math.max(0, -top / mobileDistance()));
    }
    return Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * MOBILE_VH)));
  }

  function readTarget() {
    if (reducedMotion || rig.dataset.active) return 1; // wybrana część: zawsze rozłożony
    return Math.min(1, Math.max(0, (scrollProgress() - 0.03) / 0.8));
  }

  const smooth = (t) => t * t * (3 - 2 * t);

  function render(dt) {
    const e = smooth(shown); // 0 = złożony, 1 = rozłożony
    rig.style.setProperty("--e", e.toFixed(4));
    const state = e > 0.985 ? "open" : e > 0.004 ? "moving" : "whole";
    if (rig.dataset.state !== state) rig.dataset.state = state;
    replay.textContent = e > 0.5 ? "Złóż telefon" : "Rozłóż na części";

    // Obraz z filmu widać tylko na początku rozkładania.
    if (loaded && e < 0.4 && !dragging) {
      phase += (dt * 2 * Math.PI) / SWAY_S;
      // Przy rozkładaniu kołysanie płynnie dochodzi do ujęcia z przodu.
      const toFront = smooth(Math.min(1, e / 0.16));
      draw(frameAt(swayAngle(phase) * (1 - toFront) + FRONT * toFront));
    }
  }

  // Pętla działa, gdy hero jest widoczne: kołysanie trwa, dopóki nikt nie przewija.
  let visible = true;
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    target = readTarget();
    shown += (target - shown) * (1 - Math.exp(-dt * 7)); // wygładza przewijanie kółkiem
    if (Math.abs(target - shown) < 0.0008) shown = target;
    render(dt);
    const idle = shown === target && (reducedMotion || shown > 0.4 || !loaded);
    if (visible && !idle) requestAnimationFrame(tick);
    else running = false;
  }

  function wake() {
    if (running || !visible) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(tick);
  }

  function layout() {
    if (!wrapper) return;
    const header = document.querySelector(".header");
    wrapper.style.setProperty("--header-h", `${header ? header.offsetHeight : 66}px`);
    wrapper.style.setProperty("--hero-h", `${hero.offsetHeight}px`);
    wrapper.style.setProperty("--pin-vh", String(PIN_VH));
    wake();
  }

  if (!reducedMotion) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      }).observe(hero);
    }
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", layout);
    desktop.addEventListener("change", layout);
  }
  document.addEventListener("mi:active", (event) => {
    if (event.detail.id) rig.dataset.active = event.detail.id;
    else delete rig.dataset.active;
    wake();
  });

  // Przycisk pod telefonem przewija do rozłożonego albo z powrotem do złożonego.
  replay.addEventListener("click", () => {
    const opening = shown < 0.5;
    const header = document.querySelector(".header");
    const offset = wrapper ? wrapper.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) : 0;
    let full;
    if (desktop.matches) full = offset + pinDistance() * 0.9;
    else if (track) full = track.getBoundingClientRect().top + window.scrollY - ((header ? header.offsetHeight : 0) + 8) + mobileDistance() * 0.9;
    else full = window.innerHeight * MOBILE_VH;
    window.scrollTo({ top: opening ? full : 0, behavior: "smooth" });
  });

  // Telefon można dotknąć i obrócić; po puszczeniu kołysanie rusza od tego miejsca.
  let drag = null;
  let dragging = false;
  let moved = 0;
  canvas.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, frame: current };
    dragging = true;
    moved = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    moved = Math.max(moved, Math.abs(dx));
    draw(drag.frame - (dx / 320) * (COUNT - 1)); // 320 px = od przodu do tyłu
  });
  function endDrag() {
    if (!drag) return;
    drag = null;
    dragging = false;
    // Faza kołysania odpowiadająca bieżącej klatce, żeby ruch nie skoczył.
    const u = (ANGLES[Math.round(current)] - BACK) / (FRONT - BACK);
    phase = Math.acos(Math.min(1, Math.max(-1, 1 - 2 * u)));
    if (moved < 6) replay.click();
    wake();
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // ------------------------------------------------------------------ start

  layout();
  target = readTarget();
  shown = reducedMotion ? 1 : target; // odświeżenie w połowie strony: od razu właściwy stan
  render(0);
  load()
    .then(() => {
      loaded = true;
      replay.hidden = false;
      rig.classList.add("is-ready");
      if (reducedMotion) return;
      if (shown > 0.004) draw(0);
      else if (!rig.dataset.active) rig.classList.add("is-entering");
      wake();
    })
    .catch(() => {
      // Klatki się nie wczytały: zostaje rozłożony telefon.
      shown = target = 1;
      render(0);
    });
})();
