import { expect, test, type Page } from "@playwright/test";

/**
 * Real-device-profile checks for the 3D scene: iPhones and iPads run on WebKit (Safari's
 * engine), Android profiles on Chrome. For each device we read the rendered WebGL pixels back
 * and assert the particles are actually drawn and centred on the layout slot reserved for them
 * (the [data-stage] on small screens, the right-hand stage on large ones). No horizontal
 * overflow, no runtime errors.
 */

type Stats = { count: number; cx: number; cy: number; region: { x: number; y: number; w: number; h: number } };

/** Draws the WebGL canvas into a 2D canvas and measures drawn (non-transparent) pixels in a region. */
async function measure(page: Page, sectionId: string): Promise<Stats> {
  return page.evaluate((id) => {
    const gl = document.querySelector<HTMLCanvasElement>("[data-testid=scene-layer] canvas");
    if (!gl) throw new Error("no WebGL canvas");
    const section = document.getElementById(id)!;
    const stage = section.querySelector<HTMLElement>("[data-stage]");
    const compact = window.innerWidth < 1024 && stage && stage.offsetParent !== null;
    const rect = compact
      ? stage!.getBoundingClientRect()
      : { left: window.innerWidth * 0.5, top: 0, width: window.innerWidth * 0.5, height: window.innerHeight };
    // Measure a margin around the stage too, so a misplaced form still counts (and shows up off-centre).
    const pad = compact ? Math.min(rect.width, rect.height) * 0.35 : 0;
    const region = {
      x: Math.max(0, rect.left - pad),
      y: Math.max(0, rect.top - pad),
      w: Math.min(window.innerWidth, rect.left + rect.width + pad) - Math.max(0, rect.left - pad),
      h: Math.min(window.innerHeight, rect.top + rect.height + pad) - Math.max(0, rect.top - pad),
    };
    const scale = gl.width / gl.clientWidth;
    const copy = document.createElement("canvas");
    copy.width = gl.width;
    copy.height = gl.height;
    const ctx = copy.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(gl, 0, 0);
    const sx = Math.round(region.x * scale);
    const sy = Math.round(region.y * scale);
    const sw = Math.max(1, Math.round(region.w * scale));
    const sh = Math.max(1, Math.round(region.h * scale));
    const data = ctx.getImageData(sx, sy, sw, sh).data;
    let count = 0;
    let mx = 0;
    let my = 0;
    for (let y = 0; y < sh; y += 2) {
      for (let x = 0; x < sw; x += 2) {
        if (data[(y * sw + x) * 4 + 3] > 40) {
          count++;
          mx += x;
          my += y;
        }
      }
    }
    const cx = count ? region.x + mx / count / scale : -1;
    const cy = count ? region.y + my / count / scale : -1;
    return {
      count,
      cx,
      cy,
      region: { x: rect.left, y: rect.top, w: rect.width, h: rect.height },
    };
  }, sectionId);
}

test("3D renders, aligned to its stage, no overflow", async ({ page }, testInfo) => {
  const name = testInfo.project.name.replace(/^device: /, "");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !/GPU stall|GL Driver|swiftshader/i.test(message.text())) {
      errors.push(`console: ${message.text()}`);
    }
  });
  await page.addInitScript(() => {
    (window as Window & { __AA_TEST__?: boolean }).__AA_TEST__ = true;
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-scene", "ready", { timeout: 25_000 });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "horizontal overflow").toBeLessThanOrEqual(0);

  for (const id of ["top", "about", "toolkit", "beyond"]) {
    if (id !== "top") {
      await page.evaluate((target) => {
        const section = document.getElementById(target)!;
        const stage = section.querySelector<HTMLElement>("[data-stage]");
        const anchor = window.innerWidth < 1024 && stage && stage.offsetParent !== null ? stage : section;
        anchor.scrollIntoView({ block: anchor === section ? "start" : "center" });
      }, id);
    }
    await page.waitForTimeout(2200);
    const stats = await measure(page, id);
    const label = `${name} · ${id}`;
    if (process.env.DEVICE_SHOTS) {
      await page.screenshot({ path: `${process.env.DEVICE_SHOTS}/${name.replace(/\W+/g, "-")}-${id}.png` });
    }
    expect(stats.count, `${label}: particles drawn`).toBeGreaterThan(150);
    const compact = (page.viewportSize()?.width ?? 1440) < 1024;
    if (compact) {
      const centreX = stats.region.x + stats.region.w / 2;
      const centreY = stats.region.y + stats.region.h / 2;
      const tolerance = Math.max(stats.region.w, stats.region.h) * 0.18;
      expect(Math.abs(stats.cx - centreX), `${label}: horizontal centring`).toBeLessThan(tolerance);
      expect(Math.abs(stats.cy - centreY), `${label}: vertical centring`).toBeLessThan(tolerance);
    } else {
      // Large screens: the form lives in the right-hand stage, clear of the text column.
      expect(stats.cx, `${label}: in the right-hand stage`).toBeGreaterThan(page.viewportSize()!.width * 0.55);
    }
  }
  // Text-only sections on phones/tablets: the scene fades out so nothing sits behind the copy.
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    for (const id of ["experience", "work", "education", "contact"]) {
      await page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ block: "start" }), id);
      await page.waitForTimeout(2200);
      const drawn = await page.evaluate(() => {
        const gl = document.querySelector<HTMLCanvasElement>("[data-testid=scene-layer] canvas")!;
        const copy = document.createElement("canvas");
        copy.width = gl.width;
        copy.height = gl.height;
        const ctx = copy.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(gl, 0, 0);
        const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
        let count = 0;
        for (let i = 3; i < data.length; i += 16) if (data[i] > 40) count++;
        return count;
      });
      if (process.env.DEVICE_SHOTS) {
        await page.screenshot({ path: `${process.env.DEVICE_SHOTS}/${name.replace(/\W+/g, "-")}-${id}.png` });
      }
      expect(drawn, `${name} · ${id}: no 3D behind text`).toBeLessThan(40);
    }
  }
  expect(errors, errors.join("\n")).toEqual([]);
});
