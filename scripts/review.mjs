// Screenshots of the local site for a visual check.
// Usage: node scripts/review.mjs <outDir> [baseUrl] [path]
// Writes desktop light, desktop dark and phone captures, cut into tiles.
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const out = process.argv[2];
const base = process.argv[3] ?? "http://127.0.0.1:4399";
const path = process.argv[4] ?? "/";
const only = process.argv[5];

const views = [
  { name: "desktop-light", width: 1440, height: 900, theme: "light", tile: 1500 },
  { name: "desktop-dark", width: 1440, height: 900, theme: "dark", tile: 1500 },
  { name: "phone-light", width: 390, height: 844, theme: "light", tile: 1800, scale: 2 },
  { name: "tablet-dark", width: 820, height: 1100, theme: "dark", tile: 1700 },
].filter((view) => !only || only.split(",").includes(view.name));

await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

for (const view of views) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewport({ width: view.width, height: view.height, deviceScaleFactor: view.scale ?? 1 });
  await page.evaluateOnNewDocument((theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }, view.theme);
  await page.goto(base + path, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1200));

  // Walk the page so every reveal has played before the capture.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(view.height * 0.6)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await new Promise((r) => setTimeout(r, 220));
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 900));

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const png = await page.screenshot({ type: "png", fullPage: true });
  const meta = await sharp(png).metadata();
  const tile = view.tile * (view.scale ?? 1);
  let index = 0;
  for (let top = 0; top < meta.height; top += tile) {
    index += 1;
    const height = Math.min(tile, meta.height - top);
    await sharp(png)
      .extract({ left: 0, top, width: meta.width, height })
      .jpeg({ quality: 82 })
      .toFile(`${out}/${view.name}-${index}.jpg`);
  }
  console.log(
    `${view.name}: ${meta.width}x${meta.height}, ${index} tiles, sideways overflow ${overflow}px, errors ${errors.length}`,
  );
  errors.slice(0, 5).forEach((error) => console.log("  ", error.slice(0, 300)));
  await page.close();
}

await browser.close();
