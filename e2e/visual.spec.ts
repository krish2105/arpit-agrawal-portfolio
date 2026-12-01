import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Opt-in visual QA: full-page screenshots at representative widths in both themes.
 * Run with: npm run test:visual   (images land in VISUAL_DIR, default ./test-results/visual)
 */
test.skip(!process.env.VISUAL, "Set VISUAL=1 to capture screenshots");

const OUT = process.env.VISUAL_DIR ?? join(process.cwd(), "test-results", "visual");
const WIDTHS = [
  { name: "phone-360", width: 360, height: 780 },
  { name: "phone-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

for (const theme of ["light", "dark"] as const) {
  for (const size of WIDTHS) {
    test(`${theme} ${size.name}`, async ({ page }) => {
      mkdirSync(OUT, { recursive: true });
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.addInitScript((t) => window.localStorage.setItem("aa-theme-v2", t), theme);
      await page.goto("/");
      await page.waitForTimeout(2500);
      await page.screenshot({ path: join(OUT, `${theme}-${size.name}-hero.png`) });
      // No horizontal overflow at any width.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      for (const id of ["about", "work", "toolkit", "beyond", "contact"]) {
        await page.evaluate((target) => {
          const el = document.getElementById(target);
          if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40);
        }, id);
        await page.waitForTimeout(1600);
        await page.screenshot({ path: join(OUT, `${theme}-${size.name}-${id}.png`) });
      }
    });
  }
}

test("case study light desktop", async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/partproof");
  // Scroll through so every entrance reveal has fired before the full-page capture.
  for (let y = 0; y < 6000; y += 450) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  const pending = await page.locator("[data-reveal=pending]").count();
  expect(pending).toBe(0);
  await page.screenshot({ path: join(OUT, "case-partproof-full.png"), fullPage: true });
});
