import { expect, test } from "@playwright/test";

/**
 * Desktop layout: at every common width, the 3D form for each section must sit in the free
 * stage to the right of the text column. Nothing drawn over the text, nothing clipped at the
 * right edge of the screen. Reads the rendered WebGL pixels back from the canvas.
 */
test.skip(({ isMobile }) => isMobile, "Desktop layout only");

const WIDTHS = [
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const TARGETS = [
  { section: "top", scroll: null },
  { section: "about", scroll: "#about" },
  { section: "experience", scroll: "#experience" },
  { section: "work", scroll: "[data-project=partproof]" },
  { section: "work", scroll: "[data-project=sanad]" },
  { section: "work", scroll: "[data-project=kosa-ki-kala]" },
  { section: "toolkit", scroll: "#toolkit" },
  { section: "education", scroll: "#education" },
  { section: "beyond", scroll: "#beyond" },
  { section: "contact", scroll: "#contact" },
];

for (const size of WIDTHS) {
  test(`3D stays in its stage at ${size.width}×${size.height}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(size);
    await page.addInitScript(() => {
      (window as Window & { __AA_TEST__?: boolean }).__AA_TEST__ = true;
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-scene", "ready", { timeout: 25_000 });
    // Pointer centred = no parallax tilt, the state in which the poster hands over to WebGL.
    await page.mouse.move(size.width / 2, size.height / 2);
    await page.waitForTimeout(1500);

    // The static poster (shown before WebGL, and without it) must line up with the 3D emblem.
    const alignment = await page.evaluate(() => {
      const gl = document.querySelector<HTMLCanvasElement>("[data-testid=scene-layer] canvas")!;
      const scale = gl.width / gl.clientWidth;
      const copy = document.createElement("canvas");
      copy.width = gl.width;
      copy.height = gl.height;
      const ctx = copy.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(gl, 0, 0);
      const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
      // The lime disc: opaque, strongly green pixels. Use the centroid (the tiny lime orbit nodes
      // barely move it) and the vertical span through the centre column for the diameter.
      const isLime = (i: number) => data[i + 3] > 230 && data[i + 1] > 200 && data[i + 2] < 120;
      let sx = 0;
      let sy = 0;
      let n = 0;
      for (let y = 0; y < copy.height; y += 2) {
        for (let x = 0; x < copy.width; x += 2) {
          if (isLime((y * copy.width + x) * 4)) {
            sx += x;
            sy += y;
            n++;
          }
        }
      }
      const cx = sx / n;
      const cy = sy / n;
      const column = Math.round(cx);
      let top = -1;
      let bottom = -1;
      for (let y = 0; y < copy.height; y++) {
        if (isLime((y * copy.width + column) * 4)) {
          if (top < 0) top = y;
          bottom = y;
        }
      }
      const disc = document.querySelector<HTMLElement>("[data-testid=emblem-disc]")!.getBoundingClientRect();
      return {
        webgl: { cx: cx / scale, cy: cy / scale, d: (bottom - top) / scale },
        poster: { cx: disc.left + disc.width / 2, cy: disc.top + disc.height / 2, d: disc.width },
      };
    });
    expect(Math.abs(alignment.webgl.cx - alignment.poster.cx), "poster/WebGL disc x").toBeLessThan(10);
    expect(Math.abs(alignment.webgl.cy - alignment.poster.cy), "poster/WebGL disc y").toBeLessThan(10);
    expect(Math.abs(alignment.webgl.d - alignment.poster.d), "poster/WebGL disc size").toBeLessThan(14);
    await page.mouse.move(5, 5);

    for (const target of TARGETS) {
      if (target.scroll) {
        await page.evaluate((selector) => {
          const el = document.querySelector<HTMLElement>(selector)!;
          el.scrollIntoView({ block: selector.startsWith("[data-project") ? "center" : "start" });
        }, target.scroll);
      }
      await page.waitForTimeout(2300);
      const result = await page.evaluate((sectionId) => {
        const gl = document.querySelector<HTMLCanvasElement>("[data-testid=scene-layer] canvas")!;
        const column = document.querySelector<HTMLElement>(`#${sectionId} [data-content-column]`)!;
        const columnRight = column.getBoundingClientRect().right;
        const scale = gl.width / gl.clientWidth;
        const copy = document.createElement("canvas");
        copy.width = gl.width;
        copy.height = gl.height;
        const ctx = copy.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(gl, 0, 0);
        const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
        // Column histogram of drawn pixels. The hero's decorative starfield is drawn at ≤ ~36%
        // opacity (alpha < ~95) and is meant to reach the screen edges, so only pixels above
        // alpha 110 (the forms themselves) count.
        const columns = new Uint32Array(copy.width);
        for (let y = 0; y < copy.height; y += 2) {
          for (let x = 0; x < copy.width; x++) {
            if (data[(y * copy.width + x) * 4 + 3] > 110) columns[x]++;
          }
        }
        // Ignore the sparse decorative starfield: the form's left edge is the first column with a
        // meaningful share (8%) of the densest column's drawn pixels.
        let densest = 0;
        for (let x = 0; x < copy.width; x++) densest = Math.max(densest, columns[x]);
        const threshold = Math.max(3, densest * 0.08);
        let left = -1;
        for (let x = 0; x < copy.width; x++) {
          if (columns[x] >= threshold) {
            left = x;
            break;
          }
        }
        const edge = Math.round(3 * scale);
        let atRightEdge = 0;
        for (let x = copy.width - edge; x < copy.width; x++) if (columns[x] >= threshold) atRightEdge++;
        return { columnRight, left: left / scale, atRightEdge };
      }, target.section === "top" ? "top" : target.section);
      const label = `${size.width}px · ${target.scroll ?? "hero"}`;
      expect(result.left, `${label}: form starts right of the text column (${Math.round(result.columnRight)}px)`).toBeGreaterThanOrEqual(
        result.columnRight - 4,
      );
      expect(result.atRightEdge, `${label}: not clipped at the right edge`).toBe(0);
    }
  });
}
