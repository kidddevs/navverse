// Desktop / tablet / mobile layout audit against the running dev server.
// Run: node scripts/responsiveness-check.mjs
import { chromium } from "playwright-core";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, isMobile: false, hasTouch: false },
  { name: "tablet", width: 834, height: 1112, isMobile: true, hasTouch: true },
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = [];
for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 160));
  });
  page.on("pageerror", (error) => errors.push(String(error).slice(0, 160)));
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
    const overlaps = (a, b) =>
      !!a && !!b && a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
    const info = rect(".info-panel");
    const zoom = rect(".zoom-controls");
    const time = rect(".time-bar");
    const actions = rect(".hud-actions");
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
      mobileMedia: window.matchMedia("(max-width: 760px)").matches,
      info, zoom, time, actions,
      zoomOverlapsInfo: overlaps(zoom, info),
      zoomOverlapsTime: overlaps(zoom, time),
      actionsOverlapsInfo: overlaps(actions, info),
      switches: document.querySelectorAll("[role=switch]").length,
      insideViewport: [info, zoom, time, actions].every((r) => r && r.x >= 0 && r.y >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight),
    };
  });

  await page.getByRole("button", { name: /Browse/i }).click();
  await page.waitForSelector(".body-browser");
  await page.waitForTimeout(250);
  const sheet = await page.evaluate(() => {
    const el = document.querySelector(".body-browser");
    const r = el.getBoundingClientRect();
    return { position: getComputedStyle(el).position, inside: r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight, items: document.querySelectorAll(".browser-item").length };
  });
  await page.screenshot({ path: `data/raw/resp-${viewport.name}.png` });
  report.push({ viewport: viewport.name, size: [viewport.width, viewport.height], metrics, sheet, errors });
  await context.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
