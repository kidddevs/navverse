// Real mobile-viewport verification using the installed Google Chrome.
// Run: node scripts/mobile-check.mjs   (dev server on 127.0.0.1:5173)
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text().slice(0, 200));
});
page.on("pageerror", (error) => errors.push(String(error).slice(0, 200)));

await page.goto("http://127.0.0.1:5173", { waitUntil: "load" });
await page.waitForSelector("canvas");
await page.waitForTimeout(900);

const metrics = await page.evaluate(() => {
  const rect = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
  };
  return {
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
    mobileMediaQuery: window.matchMedia("(max-width: 760px)").matches,
    timeBar: rect(".time-bar"),
    infoPanel: rect(".info-panel"),
    zoomControls: rect(".zoom-controls"),
    hudActions: rect(".hud-actions"),
    chips: [...document.querySelectorAll(".chip")].map((chip) => ({ label: chip.textContent, active: chip.classList.contains("is-active") })),
    bodyCount: document.querySelectorAll(".navverse-label").length,
  };
});
await page.screenshot({ path: "data/raw/mobile-home.png" });

await page.getByRole("button", { name: "Browse" }).click();
await page.waitForSelector(".body-browser");
await page.waitForTimeout(300);
const sheet = await page.evaluate(() => {
  const el = document.querySelector(".body-browser");
  const r = el.getBoundingClientRect();
  return {
    x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom),
    position: getComputedStyle(el).position,
    items: document.querySelectorAll(".browser-item").length,
    focused: document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName,
    insideViewport: r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight,
  };
});
await page.screenshot({ path: "data/raw/mobile-browser.png" });
await browser.close();
console.log(JSON.stringify({ metrics, sheet, errors }, null, 2));
