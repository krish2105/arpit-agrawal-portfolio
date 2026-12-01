import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const EMAIL = "agrawa271@gmail.com";
const SECTIONS = ["about", "experience", "work", "toolkit", "education", "contact"] as const;
const PROJECTS = [
  { slug: "partproof", title: "PartProof" },
  { slug: "sanad", title: "Sanad" },
  { slug: "kosa-ki-kala", title: "Kosa Ki Kala" },
];

/**
 * WebKit reports a Next.js RSC prefetch that was cancelled because the test navigated away as
 * "…?_rsc=… due to access control checks". It is not an application error (Chrome stays silent
 * for the same cancelled request), so only that exact signature is ignored.
 */
const CANCELLED_PREFETCH = /_rsc=.*due to access control checks/;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    if (CANCELLED_PREFETCH.test(error.message)) return;
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    // Headless GPU noise from the browser itself, not from the page.
    if (/GPU stall|GL Driver Message|swiftshader/i.test(text) || CANCELLED_PREFETCH.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;

test.describe("home page", () => {
  test("core content renders without waiting for WebGL", async ({ page }) => {
    await page.goto("/?no-webgl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Building intelligent products at the intersection of AI, data & engineering.",
    );
    for (const name of [
      "Engineering foundations, a business lens.",
      "Where I’ve built so far.",
      "Three builds, three kinds of problem.",
      "Tools I reach for, grouped by the job.",
      "Three stages, one direction.",
      "Discipline, practice, curiosity.",
      "Let’s talk about AI, data and software.",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
    await expect(page.locator("html")).toHaveAttribute("data-scene", "fallback");
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByTestId("core-fallback")).toBeVisible();
  });

  test("the hero shows no photo (removed at the owner's request)", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator("#top img")).toHaveCount(0);
    expect((await request.get("/images/arpit-cutout.png")).status()).toBe(404);
  });

  test("chess has been removed from the public content", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).not.toContainText(/chess/i);
  });

  test("the WebGL scene boots and reports ready", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/");
    await expect(page.locator("[data-testid=scene-layer] canvas")).toBeAttached({ timeout: 15_000 });
    await expect(page.locator("html")).toHaveAttribute("data-scene", /ready|fallback/, { timeout: 15_000 });
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("primary navigation reaches each section", async ({ page }) => {
    test.skip(isMobile(page), "Desktop navigation only");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const id of SECTIONS) {
      await nav.locator(`a[href="#${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeInViewport({ timeout: 5_000 });
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
    }
  });

  test("mobile menu opens, navigates and closes", async ({ page }) => {
    test.skip(!isMobile(page), "Mobile only");
    await page.goto("/");
    const button = page.getByTestId("menu-button");
    await button.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await dialog.getByRole("link", { name: /Toolkit/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator("#toolkit")).toBeInViewport({ timeout: 5_000 });
  });

  test("project cards open the matching case studies", async ({ page }) => {
    for (const project of PROJECTS) {
      await page.goto("/");
      await page.getByRole("link", { name: `View case study: ${project.title}` }).click();
      // Generous timeout: under heavy parallel WebGL load, WebKit navigations can take >5s.
      await expect(page).toHaveURL(new RegExp(`/work/${project.slug}$`), { timeout: 15_000 });
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
      for (const heading of ["What it is", "Why it was worth solving", "Key decisions", "What I did", "What it taught me"]) {
        await expect(page.getByRole("heading", { level: 2, name: heading })).toBeAttached();
      }
    }
  });

  test("contact actions are correct", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("contact-email")).toHaveAttribute("href", `mailto:${EMAIL}`);
    const linkedin = page.locator('a[href="https://www.linkedin.com/in/arpit-agrawal-ai/"]').first();
    await expect(linkedin).toHaveAttribute("target", "_blank");
    await expect(linkedin).toHaveAttribute("rel", /noopener/);
    await expect(page.locator('a[href="https://github.com/ArpitAgrawal001"]').first()).toBeAttached();
    // The phone number from the résumé must never appear on the page.
    await expect(page.locator("body")).not.toContainText("7999404932");
  });

  test("every internal link and asset resolves", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.$$eval("a[href]", (links) => links.map((a) => a.getAttribute("href") ?? ""));
    const internal = [...new Set(hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//")))];
    expect(internal.length).toBeGreaterThan(3);
    for (const href of internal) {
      const response = await request.get(href.split("#")[0] || "/");
      expect(response.status(), href).toBe(200);
    }
    const pdf = await request.get("/documents/arpit-agrawal-resume.pdf");
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    for (const path of ["/icon.svg", "/opengraph-image", "/robots.txt", "/sitemap.xml"]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
    // Every in-page anchor points at an element that exists.
    const anchors = [...new Set(hrefs.filter((h) => h.startsWith("#")))];
    for (const anchor of anchors) {
      if (anchor === "#top" || anchor === "#main") continue;
      await expect(page.locator(anchor), anchor).toHaveCount(1);
    }
    // External links open safely.
    const unsafe = await page.$$eval('a[target="_blank"]', (links) =>
      links.filter((a) => !/noopener/.test(a.getAttribute("rel") ?? "")).map((a) => a.getAttribute("href")),
    );
    expect(unsafe).toEqual([]);
  });

  test("keyboard: skip link, focus order and visible focus", async ({ page, browserName }) => {
    test.skip(isMobile(page), "Keyboard flow tested on desktop");
    // macOS Safari only tabs to links with Option+Tab (its default "Press Tab to highlight" is off).
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await page.goto("/");
    await page.keyboard.press(tab);
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    await page.keyboard.press(tab);
    const focused = page.locator(":focus");
    await expect(focused).toBeVisible();
    const outline = await focused.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe("none");
  });

  test("skill groups and achievements are operable with the keyboard", async ({ page }) => {
    await page.goto("/");
    const ai = page.getByTestId("skill-group-ai");
    await ai.focus();
    await page.keyboard.press("Enter");
    await expect(ai).toHaveAttribute("aria-pressed", "true");
    const cube = page.getByTestId("beyond-cube");
    await cube.focus();
    await page.keyboard.press(" ");
    await expect(cube).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("beyond-ball")).toHaveAttribute("aria-pressed", "false");
  });

  test("touch: no grey tap flash and nothing stays grey after tapping (light theme)", async ({ page }) => {
    test.skip(!isMobile(page), "Touch devices only");
    await page.addInitScript(() => window.localStorage.setItem("aa-theme-v2", "light"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // 1. Phones paint a grey box over tapped elements unless the page turns it off. Emulators don't
    //    draw it, so assert the site-wide rule that disables it is present and inherited.
    const tapHighlight = await page.evaluate(() => {
      const rules = [...document.styleSheets].flatMap((sheet) => {
        try {
          return [...sheet.cssRules];
        } catch {
          return [];
        }
      });
      const rule = rules.find(
        (r) => r instanceof CSSStyleRule && r.selectorText === "html" && r.style.getPropertyValue("-webkit-tap-highlight-color"),
      ) as CSSStyleRule | undefined;
      const button = document.querySelector("[data-testid=theme-toggle]")!;
      return {
        declared: rule?.style.getPropertyValue("-webkit-tap-highlight-color") ?? null,
        onButton: getComputedStyle(button).getPropertyValue("-webkit-tap-highlight-color"),
      };
    });
    expect(tapHighlight.declared, "html declares a transparent tap highlight").toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
    expect(tapHighlight.onButton).toMatch(/transparent|rgba\(0, 0, 0, 0\)/);

    // 2. Tapping controls never leaves them, or the page, grey (no sticky hover colours).
    const GREYS = ["rgb(238, 238, 231)", "rgb(24, 26, 31)"]; // --surface-2 in light / dark
    const controls = [
      page.getByTestId("menu-button"),
      page.getByRole("link", { name: /Download résumé/ }).first(),
      page.getByTestId("skill-group-web"),
      page.getByTestId("beyond-cube"),
    ];
    for (const control of controls) {
      await control.scrollIntoViewIfNeeded();
      await control.tap();
      await page.waitForTimeout(350);
      const background = await control.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(GREYS, `background after tap: ${background}`).not.toContain(background);
      if ((await page.getByRole("dialog", { name: "Site menu" }).count()) > 0) await page.keyboard.press("Escape");
    }
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(246, 246, 241)");
  });

  test("switching theme never passes through grey (no colour fade)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    // Sample the page background and text colour on every frame for 700 ms after tapping/clicking.
    await page.evaluate(() => {
      const w = window as Window & { __themeSamples?: string[] };
      w.__themeSamples = [];
      const start = performance.now();
      const sample = () => {
        const body = getComputedStyle(document.body);
        w.__themeSamples!.push(`${body.backgroundColor}|${body.color}`);
        if (performance.now() - start < 700) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const toggle = page.getByTestId("theme-toggle");
    if (isMobile(page)) await toggle.tap();
    else await toggle.click();
    await page.waitForTimeout(800);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const samples = await page.evaluate(() => (window as Window & { __themeSamples?: string[] }).__themeSamples ?? []);
    const allowed = new Set([
      "rgb(10, 11, 13)|rgb(232, 230, 225)", // dark: background | ink
      "rgb(246, 246, 241)|rgb(17, 18, 20)", // light: background | ink
    ]);
    const inBetween = [...new Set(samples.filter((s) => !allowed.has(s)))];
    expect(inBetween, "intermediate (grey) colours seen during the switch").toEqual([]);
  });

  test("lands on dark, even for visitors who saved light before the default changed", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("aa-theme", "light"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe("rgb(10, 11, 13)");
  });

  test("theme toggle switches and persists", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    // Dark is the default landing theme.
    await expect(html).toHaveAttribute("data-theme", "dark");
    await page.getByTestId("theme-toggle").click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("OS reduced motion disables smooth scroll and animation", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-motion", "reduce");
    await page.waitForTimeout(500);
    await expect(html).not.toHaveClass(/\blenis\b/);
    const duration = await page.locator(".word-mask > span").first().evaluate((el) => getComputedStyle(el).animationDuration);
    expect(parseFloat(duration)).toBeLessThan(0.01);
    if (!isMobile(page)) await expect(page.getByTestId("motion-toggle")).toHaveAttribute("aria-pressed", "true");
  });
});

test("motion toggle overrides the default", async ({ page }) => {
  test.skip(isMobile(page), "Toggle lives in the desktop header and the mobile menu");
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-motion", "full");
  await page.getByTestId("motion-toggle").click();
  await expect(html).toHaveAttribute("data-motion", "reduce");
  await page.reload();
  await expect(html).toHaveAttribute("data-motion", "reduce");
});

test.describe("accessibility (axe)", () => {
  for (const [label, path, theme] of [
    ["home light", "/", "light"],
    ["home dark", "/", "dark"],
    ["case study", "/work/partproof", "light"],
  ] as const) {
    test(`${label} has no serious or critical violations`, async ({ page }) => {
      await page.addInitScript((t) => window.localStorage.setItem("aa-theme-v2", t), theme);
      await page.addInitScript(() => window.localStorage.setItem("aa-motion", "reduce"));
      await page.goto(path);
      await page.waitForTimeout(400);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(
        blocking.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`),
      ).toEqual([]);
    });
  }
});

test("case study pages render without runtime errors", async ({ page }) => {
  const errors = collectErrors(page);
  for (const project of PROJECTS) {
    await page.goto(`/work/${project.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
  }
  await page.goto("/work/does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("isn’t part of the map");
  expect(errors.filter((e) => !/404/.test(e)), errors.join("\n")).toEqual([]);
});
