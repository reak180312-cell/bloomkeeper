/* Renders the Bloomkeeper mark to the PNG/SVG icon set the browsers and
   home screens actually ask for. Run: node tools/make-icons.js */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = path.resolve(__dirname, "..");

/* Five petals on a ring, plus a rose heart. One mark, used everywhere.
   ring 20 / petal 13 leaves a clear notch between lobes so it reads as a
   flower rather than a blob; the heart at 11.5 is wide enough to seal the
   gap the petals leave in the middle. Outer extent is 33 units. */
const RING = 20, PETAL = 13, HEART = 11.5, EXTENT = RING + PETAL;
function bloom(scale, petalFill, heartFill) {
  const cx = 50, cy = 50;
  let petals = "";
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 72) * Math.PI / 180;
    petals += `<circle cx="${(cx + Math.cos(a) * RING * scale).toFixed(2)}" cy="${(cy + Math.sin(a) * RING * scale).toFixed(2)}" r="${(PETAL * scale).toFixed(2)}" fill="${petalFill}"/>`;
  }
  return petals + `<circle cx="${cx}" cy="${cy}" r="${(HEART * scale).toFixed(2)}" fill="${heartFill}"/>`;
}

const DEFS = `<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F0A9C1"/><stop offset="0.52" stop-color="#D9648B"/><stop offset="1" stop-color="#A63D63"/>
  </linearGradient>
  <radialGradient id="hl" cx="0.27" cy="0.13" r="0.72">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.26"/>
    <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
  </radialGradient>
</defs>`;

/* full-bleed: the OS applies its own mask, so never pre-round those corners */
function svgFullBleed(scale) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DEFS}
    <rect width="100" height="100" fill="url(#g)"/>
    <rect width="100" height="100" fill="url(#hl)"/>
    ${bloom(scale, "#FFFFFF", "#FBD9E5")}
  </svg>`;
}
function svgRounded(scale) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DEFS}
    <rect width="100" height="100" rx="22" fill="url(#g)"/>
    <rect width="100" height="100" rx="22" fill="url(#hl)"/>
    ${bloom(scale, "#FFFFFF", "#FBD9E5")}
  </svg>`;
}

/* Android crops maskable icons to the central 80%, so the mark must stay
   inside radius 40. At scale 1.02 it reaches 33.7. iOS crops far less. */
const TARGETS = [
  { file: "icon-512.png",         size: 512, svg: svgFullBleed(1.02) },
  { file: "icon-192.png",         size: 192, svg: svgFullBleed(1.02) },
  { file: "apple-touch-icon.png", size: 180, svg: svgFullBleed(1.15) },
  { file: "favicon-32.png",       size: 32,  svg: svgRounded(1.20) },
  { file: "favicon-16.png",       size: 16,  svg: svgRounded(1.26) }
];
console.log("maskable safe-zone check: mark reaches", (EXTENT * 1.02).toFixed(1), "of max 40");

(async () => {
  fs.writeFileSync(path.join(OUT, "favicon.svg"), svgRounded(0.92) + "\n");
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  for (const t of TARGETS) {
    const page = await browser.newPage();
    await page.setViewport({ width: t.size, height: t.size, deviceScaleFactor: 1 });
    await page.setContent(
      `<style>html,body{margin:0;padding:0}svg{display:block;width:${t.size}px;height:${t.size}px}</style>${t.svg}`,
      { waitUntil: "load" }
    );
    await page.screenshot({ path: path.join(OUT, t.file), omitBackground: false });
    await page.close();
    console.log("wrote", t.file, `${t.size}x${t.size}`);
  }
  await browser.close();
  console.log("wrote favicon.svg");
})();
