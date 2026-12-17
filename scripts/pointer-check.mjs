// Real mouse verification (Playwright + installed Chrome).
// Run: node scripts/pointer-check.mjs   (dev server on 127.0.0.1:5173)
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:5173", { waitUntil: "load" });
await page.waitForSelector(".navverse-label");
await page.waitForTimeout(1500);

// 1) A real mouse click on a label must select the body and open its card.
const label = page.locator(".navverse-label", { hasText: "Earth" }).first();
const box = await label.boundingBox();
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
await page.waitForTimeout(1800);
const afterLabel = await page.evaluate(() => ({
  title: document.querySelector(".info-panel h2")?.textContent,
  lock: window.__navverse?.lock,
  open: !!document.querySelector(".info-panel"),
}));

// 2) With labels off, a real mouse click on the Sun's disc must select it.
await page.reload({ waitUntil: "load" });
await page.waitForSelector(".navverse-label");
await page.waitForTimeout(1500);
await page.evaluate(() => [...document.querySelectorAll(".pill")].find((p) => p.textContent === "Labels")?.click());
await page.waitForTimeout(300);
await page.mouse.click(720, 450);
await page.waitForTimeout(1800);
const afterMesh = await page.evaluate(() => ({
  title: document.querySelector(".info-panel h2")?.textContent,
  lock: window.__navverse?.lock,
}));

// 3) A real drag must orbit, not select.
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(1500);
await page.mouse.move(900, 500);
await page.mouse.down();
await page.mouse.move(1050, 540, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(300);
const afterDrag = await page.evaluate(() => ({ lock: window.__navverse?.lock, title: document.querySelector(".info-panel h2")?.textContent }));

await browser.close();
console.log(JSON.stringify({ afterLabel, afterMesh, afterDrag }, null, 2));
