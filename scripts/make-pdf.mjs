// Prints the /cv/ page to public/Mootaz-Ben-Farhat-CV.pdf and builds the
// link preview image (public/og.png).
// Usage: start the site (pnpm dev --port 4399), then `pnpm pdf`.
import puppeteer from "puppeteer-core";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const base = process.argv[2] ?? "http://127.0.0.1:4399";
const pub = new URL("../public/", import.meta.url).pathname;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

const page = await browser.newPage();
await page.goto(`${base}/cv/`, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
const pdf = await page.pdf({
  path: `${pub}Mootaz-Ben-Farhat-CV.pdf`,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
  tagged: true,
});
console.log("pdf written,", Math.round(pdf.length / 1024), "kB");
await page.close();

// Link preview: the top of the home page in the light theme.
const card = await browser.newPage();
await card.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await card.evaluateOnNewDocument(() => {
  try {
    localStorage.setItem("theme", "light");
  } catch {}
});
await card.goto(`${base}/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1500));
await card.screenshot({ path: `${pub}og.png`, type: "png" });
console.log("og.png written");

await browser.close();
