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

// Social preview card (1200x630).
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<!doctype html><html><body style="margin:0;background:#05070c;display:grid;place-items:center;height:630px;overflow:hidden">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="#05070c"/>
  <g fill="none" stroke="#2b3a5c" stroke-width="1.5">
    <ellipse cx="600" cy="300" rx="360" ry="100" transform="rotate(-12 600 300)"/>
    <ellipse cx="600" cy="300" rx="500" ry="140" transform="rotate(-12 600 300)"/>
  </g>
  <circle cx="955" cy="250" r="6" fill="#6ea8ff"/>
  <circle cx="250" cy="350" r="4" fill="#8b96ab"/>
  <circle cx="600" cy="300" r="11" fill="#e8edf7"/>
  <text x="600" y="272" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="76" font-weight="700" letter-spacing="26" fill="#e8edf7">NAVVERSE</text>
  <text x="600" y="322" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="20" letter-spacing="7" fill="#8b96ab">A MAP OF THE OBSERVABLE UNIVERSE</text>
  <text x="600" y="470" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="18" fill="#6ea8ff">JPL ephemerides · 460 named moons · HYG star motion · OpenNGC deep sky</text>
</svg></body></html>`);
await og.screenshot({ path: "public/og-image.png" });
await browser.close();
console.log("docs/screenshot.png, docs/mobile.png and public/og-image.png written");
