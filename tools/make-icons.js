/* Renders the Glow Up wordmark to the icon set browsers and home screens
   actually ask for. Run: node tools/make-icons.js
   The logo is typographic, so tiny favicons drop to a GU monogram: a stacked
   four-letter wordmark turns to mush below about 48px. */
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = path.resolve(__dirname, "..");

const BG = "#E8CFDC";   // dusty pink ground
const FG = "#7D5858";   // muted maroon lettering

function pageHTML(size, lines, targetFrac, radius) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap">
<style>
  html,body{margin:0;padding:0;background:transparent;}
  .icon{
    width:${size}px;height:${size}px;border-radius:${radius}px;
    background:${BG};display:grid;place-items:center;overflow:hidden;
  }
  .wm{
    font-family:"Archivo Black",sans-serif;color:${FG};
    line-height:.90;letter-spacing:-.018em;text-align:center;
    display:flex;flex-direction:column;align-items:center;
  }
</style></head><body>
<div class="icon"><div class="wm">${lines.map(l => "<span>" + l + "</span>").join("")}</div></div>
<script>
  window.__fit = async function(){
    await document.fonts.load('1em "Archivo Black"');
    await document.fonts.ready;
    var wm = document.querySelector('.wm');
    wm.style.fontSize = (${size} * 0.3) + 'px';
    var w = wm.getBoundingClientRect().width;
    // width scales linearly with font-size, so one pass lands it exactly
    wm.style.fontSize = ((${size} * 0.3) * (${size} * ${targetFrac}) / w) + 'px';
    return wm.getBoundingClientRect().width / ${size};
  };
</script></body></html>`;
}

/* Android crops maskable icons to the central 80%, so full-bleed art must
   keep the mark inside that. 0.62 leaves comfortable room. */
const TARGETS = [
  { file: "icon-512.png",         size: 512, lines: ["GLOW", "UP"], frac: 0.62, radius: 0 },
  { file: "icon-192.png",         size: 192, lines: ["GLOW", "UP"], frac: 0.62, radius: 0 },
  { file: "apple-touch-icon.png", size: 180, lines: ["GLOW", "UP"], frac: 0.70, radius: 0 },
  { file: "favicon-32.png",       size: 32,  lines: ["GU"],         frac: 0.66, radius: 7 },
  { file: "favicon-16.png",       size: 16,  lines: ["GU"],         frac: 0.72, radius: 3.5 }
];

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="${BG}"/>
  <text x="50" y="50" fill="${FG}" font-family="Archivo Black, Arial Black, sans-serif"
        font-size="46" letter-spacing="-1" text-anchor="middle" dominant-baseline="central">GU</text>
</svg>
`;

(async () => {
  fs.writeFileSync(path.join(OUT, "favicon.svg"), FAVICON_SVG);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  for (const t of TARGETS) {
    const page = await browser.newPage();
    await page.setViewport({ width: t.size, height: t.size, deviceScaleFactor: 1 });
    await page.setContent(pageHTML(t.size, t.lines, t.frac, t.radius), { waitUntil: "networkidle0" });
    const got = await page.evaluate(() => window.__fit());
    const font = await page.evaluate(() => {
      const el = document.querySelector(".wm");
      return document.fonts.check(getComputedStyle(el).fontSize + ' "Archivo Black"');
    });
    await page.screenshot({ path: path.join(OUT, t.file), omitBackground: true });
    await page.close();
    console.log(`wrote ${t.file.padEnd(22)} ${t.size}x${t.size}  mark=${(got * 100).toFixed(0)}% wide  archivoBlackLoaded=${font}`);
  }
  await browser.close();
  console.log("wrote favicon.svg");
})();
