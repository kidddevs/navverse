// Keyboard and accessibility-tree audit against the running dev server.
// Run: node scripts/a11y-check.mjs
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:5173", { waitUntil: "load" });
await page.waitForSelector("canvas");
await page.waitForTimeout(900);

const labelStats = await page.evaluate(() => {
  const labels = [...document.querySelectorAll(".navverse-label")];
  return {
    total: labels.length,
    tabbable: labels.filter((l) => l.tabIndex === 0).length,
    hiddenButTabbable: labels.filter((l) => l.classList.contains("is-hidden") && l.tabIndex === 0).length,
    visibleButNotTabbable: labels.filter((l) => !l.classList.contains("is-hidden") && l.tabIndex !== 0).length,
  };
});

const tabWalk = [];
for (let i = 0; i < 12; i++) {
  await page.keyboard.press("Tab");
  tabWalk.push(await page.evaluate(() => {
    const el = document.activeElement;
    return {
      tag: el?.tagName,
      name: (el?.getAttribute("aria-label") || el?.textContent || "").trim().slice(0, 28),
      cls: String(el?.className ?? "").split(" ")[0],
    };
  }));
}

await page.evaluate(() => document.querySelector(".play-button").focus());
const pressedBefore = await page.getAttribute(".play-button", "aria-pressed");
await page.keyboard.press("Space");
await page.waitForTimeout(150);
const pressedAfter = await page.getAttribute(".play-button", "aria-pressed");

await page.keyboard.press("f");
await page.waitForTimeout(300);
const browserOpened = await page.evaluate(() => ({
  open: !!document.querySelector(".body-browser"),
  focused: document.activeElement?.getAttribute("aria-label"),
}));
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
const afterEscape = await page.evaluate(() => ({
  open: !!document.querySelector(".body-browser"),
  focused: (document.activeElement?.textContent ?? "").trim().slice(0, 20),
}));

await page.keyboard.press("?");
await page.waitForTimeout(250);
const helpOpen = await page.evaluate(() => !!document.querySelector(".shortcuts-panel"));
await page.keyboard.press("Escape");

const slider = await page.evaluate(() => {
  const el = document.querySelector(".time-slider");
  return { valueText: el?.getAttribute("aria-valuetext"), ariaLabel: el?.getAttribute("aria-label") };
});

const timeBefore = await page.textContent(".time-head time");
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(900);
const timeAfter = await page.textContent(".time-head time");
const timeAnnouncement = await page.evaluate(() => document.querySelector('[aria-live="polite"]')?.textContent?.trim());

const session = await page.context().newCDPSession(page);
const { nodes } = await session.send("Accessibility.getFullAXTree");
const buttons = nodes.filter((n) => n.role?.value === "button");
const unnamedButtons = buttons.filter((n) => !(n.name?.value ?? "").trim());
const ignoredNodes = nodes.filter((n) => n.ignored).length;

await page.screenshot({ path: "data/raw/desktop-home.png" });
await page.keyboard.press("f");
await page.waitForTimeout(350);
await page.screenshot({ path: "data/raw/desktop-browser.png" });
await browser.close();

console.log(JSON.stringify({
  labelStats,
  tabWalk,
  playToggle: { before: pressedBefore, after: pressedAfter },
  browserOpened,
  afterEscape,
  helpOpen,
  timeStep: { before: timeBefore, after: timeAfter, announced: timeAnnouncement },
  timeSlider: slider,
  axTree: { buttons: buttons.length, unnamedButtons: unnamedButtons.length, ignoredNodes },
}, null, 2));
