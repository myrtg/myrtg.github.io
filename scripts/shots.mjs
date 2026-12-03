// Captures the project preview images from the live product sites.
// Usage: node scripts/shots.mjs
// Cookie banners are declined and pop-ups closed before the capture.
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = new URL("../public/work/", import.meta.url).pathname;

const targets = [
  { name: "kalone", url: "https://www.kalone.ai/", dismiss: ["Decline"] },
  { name: "vistasy", url: "https://www.vistasy.clinic/en/home", dismiss: ["Decline", "Reject"] },
  { name: "sentinaly", url: "https://www.sentinaly.com/", dismiss: ["Decline"] },
  { name: "oseana", url: "https://oseana.tn/", dismiss: ["NON, MERCI", "Non, merci", "Refuser"] },
];

const clickByText = (page, labels) =>
  page.evaluate((labels) => {
    const wanted = labels.map((l) => l.toLowerCase());
    const nodes = [...document.querySelectorAll("button, a, [role=button]")];
    let clicked = 0;
    for (const el of nodes) {
      const text = (el.textContent || "").trim().toLowerCase();
      if (wanted.includes(text)) {
        el.click();
        clicked += 1;
      }
    }
    return clicked;
  }, labels);

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

for (const t of targets) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  try {
    await page.goto(t.url, { waitUntil: "networkidle2", timeout: 45000 });
  } catch {
    // Some sites never go idle; what has loaded is enough.
  }
  await new Promise((r) => setTimeout(r, 2500));
  for (let i = 0; i < 3; i += 1) {
    const n = await clickByText(page, t.dismiss);
    await new Promise((r) => setTimeout(r, 900));
    if (!n) break;
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 600));
  const png = await page.screenshot({ type: "png" });
  await sharp(png).resize(1600).webp({ quality: 80 }).toFile(`${OUT}${t.name}.webp`);
  console.log("saved", t.name);
  await page.close();
}

await browser.close();
