// Wpisuje porady z porady.js do stron poradników, żeby treść była wszędzie taka sama.
// Uruchom z dowolnego miejsca:  node narzedzia/aktualizuj-poradniki.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "porady.js"), "utf8");
const { PORADY, RESTART } = new Function(`${source}; return { PORADY, RESTART };`)();

const esc = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const items = (list) => list.map((item) => `<li>${esc(item)}</li>`).join("");

let changed = 0;
for (const [key, porada] of Object.entries(PORADY)) {
  const file = path.join(root, porada.poradnik);
  let page = fs.readFileSync(file, "utf8");
  const start = `<!-- porady:${key} -->`;
  const end = `<!-- /porady:${key} -->`;
  if (!page.includes(start)) continue; // np. problemy-z-iphone.html ma własny układ

  const restart =
    key === "screen"
      ? `\n        <h2>Twardy restart</h2>\n        <ul class="dont"><li><strong>iPhone 8 i nowsze (także SE 2020 i 2022):</strong> ${RESTART.nowe}</li><li><strong>iPhone 7 i 7 Plus:</strong> ${RESTART.siodemka}</li><li><strong>iPhone 6s i starsze:</strong> ${RESTART.starsze}</li></ul>`
      : "";

  const block = `${start}
        <h2>Pierwsza pomoc: sprawdź w kilka minut</h2>
        <ol class="diy-steps">${items(porada.kroki)}</ol>${restart}
        <h2>Co oznacza wynik</h2>
        <table><tbody>${porada.wyniki.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
        <h2>Czego nie robić</h2>
        <ul class="dont">${items(porada.nieRob)}</ul>
        <div class="cta-box">
          <h2>Kiedy zadzwonić</h2>
          <p>${esc(porada.zadzwon)}</p>
        ${end}`;

  const next = page.replace(new RegExp(`${start}[\\s\\S]*?${end}`), () => block);
  if (next !== page) {
    fs.writeFileSync(file, next);
    changed += 1;
  }
}
console.log(`Zaktualizowane strony: ${changed}`);
