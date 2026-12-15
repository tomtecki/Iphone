// Poradniki: menu mobilne, cena "od" z cennik.js i zdarzenia Umami.
(() => {
  "use strict";

  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", String(nav.classList.toggle("is-open")));
  });

  const KEYS = {
    screen: ["wyswietlaczZamiennik", "wyswietlaczOled", "wyswietlaczOryginalny", "szybaWyswietlacza"],
    battery: ["bateriaZamiennik", "bateriaProgramowalna", "bateriaOryginalna"],
    camera: ["kameraTylna", "szkloAparatu", "kameraPrzednia"],
    charging: ["gniazdoLadowania"],
    speaker: ["regeneracjaGlosnikow", "glosnikGorny", "glosnikDolny"]
  };

  if (typeof CENNIK !== "undefined") {
    document.querySelectorAll("[data-from]").forEach((element) => {
      const keys = KEYS[element.dataset.from];
      if (!keys) {
        element.textContent = "po darmowej diagnozie";
        return;
      }
      element.innerHTML = 'zależy od modelu i wyboru. Szczegóły w zakładce <a href="index.html#cennik">cennik</a>';
    });
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-track]");
    if (target && window.umami) window.umami.track(target.dataset.track);
  });
})();
