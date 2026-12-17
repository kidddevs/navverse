// Capture README screenshots from the running dev server.
// Run: node scripts/capture-docs.mjs
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const desktop = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await desktop.goto("http://127.0.0.1:5173", { waitUntil: "load" });
await desktop.waitForSelector("canvas");
await desktop.waitForTimeout(1800);
await desktop.screenshot({ path: "docs/screenshot.png" });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await mobile.goto("http://127.0.0.1:5173", { waitUntil: "load" });
await mobile.waitForSelector("canvas");
await mobile.waitForTimeout(1800);
await mobile.screenshot({ path: "docs/mobile.png" });

await browser.close();
console.log("docs/screenshot.png and docs/mobile.png written");
