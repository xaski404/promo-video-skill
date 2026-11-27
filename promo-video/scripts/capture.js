// Screenshots a website for a Remotion promo video.
// Usage: node capture.js <config.json>
// config: {
//   "baseUrl": "https://example.com",
//   "pages": ["/", "/oferta"],
//   "outDir": "public/shots",
//   "cookieButtons": ["Akceptuję", "Accept all", "Zgadzam się"],
//   "targets": { "/": [["menu", "#menu", 0], ["badge", "TEKST NA STRONIE", 1]] }
// }
// Writes <kind>_<page>_view.png (first screen), <kind>_<page>_full.png (whole page)
// for kind d (desktop 1440), t (tablet 820), m (mobile 390), plus boxes.json with
// element rectangles in CSS px of the desktop page. A target is [label, text-or-#selector, levelsUp].
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const cfg = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = cfg.outDir || "public/shots";
fs.mkdirSync(out, { recursive: true });

const VIEWPORTS = [
  ["d", { width: 1440, height: 900 }, 1.5],
  ["t", { width: 820, height: 1180 }, 2],
  ["m", { width: 390, height: 844 }, 2],
];

const pageName = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "_"));

async function acceptCookies(page) {
  for (const name of cfg.cookieButtons || ["Akceptuję", "Accept", "Zgadzam się", "OK"]) {
    try {
      await page.getByRole("button", { name }).first().click({ timeout: 4000 });
      await page.waitForTimeout(500);
      return;
    } catch {}
  }
}

// Scroll the whole page so lazy images and scroll-triggered animations load.
async function warmUp(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 350) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(110);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1500);
}

(async () => {
  const browser = await chromium.launch();
  const boxes = {};
  const failedHosts = new Set();
  for (const [kind, viewport, dpr] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr, isMobile: kind !== "d", hasTouch: kind !== "d" });
    const page = await ctx.newPage();
    page.on("requestfailed", (r) => failedHosts.add(new URL(r.url()).host));
    for (const p of cfg.pages) {
      await page.goto(cfg.baseUrl + p, { waitUntil: "networkidle", timeout: 60000 });
      await acceptCookies(page);
      await page.waitForTimeout(2000);
      const name = `${kind}_${pageName(p)}`;
      await page.screenshot({ path: path.join(out, `${name}_view.png`) });
      await warmUp(page);
      await page.screenshot({ path: path.join(out, `${name}_full.png`), fullPage: true });
      if (kind === "d") {
        boxes[name] = await page.evaluate((targets) => {
          const res = {};
          for (const [label, text, up] of targets) {
            let el = null;
            if (text.startsWith("#") || text.startsWith(".")) el = document.querySelector(text);
            else {
              const all = [...document.querySelectorAll("body *")].filter(
                (e) => e.children.length < 4 && (e.innerText || "").trim().startsWith(text) && e.getBoundingClientRect().height > 0
              );
              el = all.sort((a, b) => a.innerText.length - b.innerText.length)[0] || null;
            }
            for (let i = 0; el && i < up; i++) el = el.parentElement;
            if (!el) { res[label] = null; continue; }
            const r = el.getBoundingClientRect();
            res[label] = { x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
          }
          res.pageH = document.documentElement.scrollHeight;
          return res;
        }, (cfg.targets || {})[p] || []);
      }
      console.log("captured", name);
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, "boxes.json"), JSON.stringify(boxes, null, 1));
  if (failedHosts.size) console.log("WARNING: requests failed for hosts (images may be missing):", [...failedHosts].join(", "));
  await browser.close();
})();
