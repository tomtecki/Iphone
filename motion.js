// Ruch na stronie: płynące tło i wejścia kolejnych sekcji.
// Treść jest widoczna bez tego skryptu, a przy włączonym „ogranicz ruch”
// nic się nie animuje.
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- tło
  // Linie w kształcie pisma z logo i dwie miękkie plamy koloru.
  const background = document.createElement("div");
  background.className = "bg-motion";
  background.setAttribute("aria-hidden", "true");
  background.innerHTML = `
    <i class="bg-orb bg-orb-a"></i><i class="bg-orb bg-orb-b"></i>
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <path class="bg-line bg-line-a" pathLength="100" d="M-80 640C120 300 260 240 340 380S420 660 560 560 780 180 920 260 930 640 1080 620 1330 420 1540 300"/>
      <path class="bg-line bg-line-b" pathLength="100" d="M-80 300C160 520 300 120 460 180S600 700 780 680 980 300 1140 340 1300 700 1540 620"/>
      <path class="bg-line bg-line-c" pathLength="100" d="M-80 820C200 760 300 520 520 500S760 820 960 760 1180 80 1540 120"/>
    </svg>`;
  document.body.prepend(background);

  if (reduced || !("IntersectionObserver" in window) || !document.body.animate) return;

  // ---------------------------------------------------------- wejścia sekcji
  // Każda sekcja ma własny ruch, dopasowany do tego, co pokazuje.
  const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
  const from = {
    up: { opacity: 0, translate: "0 36px" },
    left: { opacity: 0, translate: "-48px 0" },
    right: { opacity: 0, translate: "48px 0" },
    pop: { opacity: 0, scale: "0.8", translate: "0 18px" },
    tilt: { opacity: 0, translate: "0 44px", rotate: "-2deg" }
  };

  // [grupa, elementy w grupie, rodzaj ruchu, odstęp w ms]
  const GROUPS = [
    [".promises", "li", "left", 130],
    [".pricing .section-head", ":scope > *", "up", 110],
    [".flow-model", ":scope > :not([hidden])", "up", 90],
    [".flow-parts", ".flow-title, .tile", "pop", 70],
    [".flow-work", ":scope > *", "up", 180],
    [".story-text", ":scope > *", "left", 110],
    [".compare", "caption, tr", "right", 110],
    [".services .section-head", ":scope > *", "up", 110],
    [".service-list", "li", "right", 90],
    [".process .section-head", ":scope > *", "up", 110],
    [".steps", "li", "up", 260],
    [".reviews .section-head", ":scope > *", "up", 110],
    [".quotes", "figure", "tilt", 120],
    [".area .section-head", ":scope > *", "up", 110],
    [".area-list", "li", "pop", 70],
    [".faq .section-head", ":scope > *", "up", 110],
    [".faq-groups", ".faq-group", "up", 130],
    [".contact", ".contact-copy > *, .contact-form", "up", 110],
    [".footer", ":scope > *", "up", 90],
    [".guide article", ":scope > *", "up", 60],
    [".hub", "li", "right", 80]
  ];

  const pending = new Map();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const group = pending.get(entry.target);
        if (!group) return;
        pending.delete(entry.target);
        observer.unobserve(entry.target);
        reveal(entry.target, group);
      });
    },
    { rootMargin: "0px 0px -12% 0px" }
  );

  function reveal(root, { items, kind, gap }) {
    root.classList.add("is-revealed");
    items.forEach((item, index) => {
      item.classList.remove("will-reveal");
      item.animate([from[kind], { opacity: 1, translate: "0 0", scale: "1", rotate: "0deg" }], {
        duration: 700,
        delay: Math.min(index * gap, 900),
        easing: EASE,
        fill: "backwards"
      });
    });
  }

  GROUPS.forEach(([selector, children, kind, gap]) => {
    document.querySelectorAll(selector).forEach((root) => {
      const items = [...root.querySelectorAll(children)];
      // To, co widać od razu po wejściu na stronę, zostaje bez chowania.
      if (!items.length || root.getBoundingClientRect().top < window.innerHeight * 0.6) return;
      items.forEach((item) => item.classList.add("will-reveal"));
      pending.set(root, { items, kind, gap });
      // Obserwujemy grupę; bardzo wysokie grupy też muszą się uruchomić.
      observer.observe(root);
    });
  });

  // Ocena i liczba opinii naliczają się przy pierwszym wejściu w sekcję.
  const title = document.querySelector("#reviews-title");
  if (title) {
    const counter = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      counter.disconnect();
      const text = title.textContent;
      let start = null;
      const step = (now) => {
        start ??= now;
        const t = Math.min(1, (now - start) / 1400);
        const eased = 1 - Math.pow(1 - t, 3);
        title.textContent = t < 1 ? `${(4.9 * eased).toFixed(1).replace(".", ",")} na 5 ze ${Math.round(164 * eased)} opinii w Google` : text;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 1 });
    counter.observe(title);
  }

  // Po zmianie części w cenniku nowe warianty wchodzą po kolei.
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-tile]")) return;
    document.querySelectorAll(".detail-head, .option, .quote-only, .selfcheck").forEach((item, index) => {
      item.animate([from.up, { opacity: 1, translate: "0 0" }], { duration: 450, delay: index * 70, easing: EASE, fill: "backwards" });
    });
  });
})();
