import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const readingGridRoutes = [
  "/why-we-exist", "/purpose-mission-vision", "/values", "/what-we-do",
  "/our-approach", "/support", "/accessibility", "/get-involved",
  "/dyspraxia", "/dyscalculia", "/dysgraphia", "/dyslexia",
];

test("reading grids keep short rows and reflow in reading order", async ({ page }, info) => {
  const desktop = info.project.name === "desktop";
  for (const route of readingGridRoutes) {
    await page.goto(route);
    const grids = page.locator("main .reading-panel-grid");
    await expect(grids.first(), route).toBeVisible();
    const layouts = await grids.evaluateAll(elements => elements.map(grid => ({
      cards: Array.from(grid.querySelectorAll(".copy-panel"), card => {
        const { x, y, width, height } = card.getBoundingClientRect();
        return { x, y, width, height };
      }),
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
    })));

    for (const { cards, columns } of layouts) {
      expect(cards.length, route).toBeGreaterThanOrEqual(2);
      expect(cards.length, route).toBeLessThanOrEqual(4);
      expect(columns, route).toBe(desktop ? 2 : 1);
      if (desktop) {
        expect(cards[1].x, route).toBeGreaterThan(cards[0].x);
        expect(cards[1].y, route).toBe(cards[0].y);
        for (const card of cards) {
          expect(card.width, route).toBeCloseTo(cards[0].width);
          expect(card.height, route).toBeCloseTo(cards[0].height);
        }
        if (cards.length > 2) {
          expect(cards[2].y, route).toBeGreaterThan(cards[0].y);
          expect(cards[2].x, route).toBe(cards[0].x);
        }
      } else {
        for (let i = 1; i < cards.length; i++) {
          expect(cards[i].x, route).toBe(cards[0].x);
          expect(cards[i].y, route).toBeGreaterThan(cards[i - 1].y);
        }
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), route).toBeLessThanOrEqual(1);
  }

  if (desktop) {
    await page.getByRole("button", { name: "Reading settings", exact: true }).click();
    await page.getByRole("combobox", { name: "Font family", exact: true }).selectOption("OpenDyslexic");
    await page.keyboard.press("Escape");
    const columns = await page.locator(".reading-panel-grid").first().evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(1);
  }
});

test("interest forms open independently with keyboard and retain entered answers", async ({ page }, info) => {
  await page.goto("/get-involved");
  const young = page.locator("#young-people"), adult = page.locator("#young-adults");
  await expect(page.locator(".membership-options .reading-panel-grid")).toHaveCount(0);
  for (const disclosure of [young, adult]) {
    await expect(disclosure).not.toHaveAttribute("open");
    await expect(disclosure.locator("form")).toBeHidden();
  }
  await young.locator(":scope > summary").focus();
  await page.keyboard.press("Enter");
  await expect(young.locator("form")).toBeVisible();
  await young.locator('input[name="fullName"]').fill("Example visitor");
  await young.locator(":scope > summary").click();
  await expect(young.locator("form")).toBeHidden();
  await adult.locator(":scope > summary").press("Space");
  await expect(adult.locator("form")).toBeVisible();
  await expect(young).not.toHaveAttribute("open");
  await young.locator(":scope > summary").click();
  await expect(young.locator('input[name="fullName"]')).toHaveValue("Example visitor");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await young.locator(":scope > summary").click();
  await adult.locator(":scope > summary").click();
  await page.screenshot({ path: info.outputPath("interest-collapsed.png"), fullPage: true });
});

test("native interest disclosures also open without JavaScript", async ({ browser }, info) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: info.project.use.baseURL, viewport: info.project.use.viewport });
  try {
    const page = await context.newPage();
    await page.goto("/get-involved");
    const disclosure = page.locator("#young-adults");
    await expect(disclosure.locator("form")).toBeHidden();
    await disclosure.locator(":scope > summary").click();
    await expect(disclosure.locator("form")).toBeVisible();
  } finally { await context.close(); }
});

test("reference grids reflow in both themes", async ({ page }, info) => {
  for (const dark of [false, true]) {
    await page.goto("/");
    await page.getByRole("button", { name: "Reading settings", exact: true }).click();
    await page.getByRole("checkbox", { name: "Dark mode", exact: true }).setChecked(dark);
    await page.keyboard.press("Escape");
    for (const selector of [".hero", ".home-principles", ".home-building"]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.locator(selector).screenshot({ path: info.outputPath(selector.slice(1) + (dark ? "-dark.png" : "-light.png")) });
    }
    await page.goto("/dyspraxia");
    await expect(page.getByRole("heading", { name: "Everyday Impact", exact: true })).toBeVisible();
    await expect(page.locator(".condition-impact-list article")).toHaveCount(3);
    await expect(page.locator(".condition-comparison section")).toHaveCount(2);
    await page.screenshot({ path: info.outputPath(dark ? "condition-dark.png" : "condition-light.png"), fullPage: true });
  }
});

test("the six Our Story panels reflow in both themes", async ({ page }, info) => {
  await page.goto("/our-story");
  const logo = page.locator("main img");
  await expect(logo).toHaveAttribute("src", /dys-embrace-transparent/);
  await expect.poll(() => logo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const panels = page.locator(".our-story-panels > .copy-panel");
  await expect(panels).toHaveCount(6);
  await expect(panels.nth(3).locator("ul > li")).toHaveCount(4);
  const positions = await panels.evaluateAll(boxes => boxes.map(box => box.getBoundingClientRect().y));
  expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b));

  for (const dark of [false, true]) {
    await page.getByRole("button", { name: "Reading settings", exact: true }).click();
    await page.getByRole("checkbox", { name: "Dark mode", exact: true }).setChecked(dark);
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveAttribute("data-theme", dark ? "dark" : "light");
    for (const index of [0, 2, 3, 5]) {
      await expect(panels.nth(index)).toHaveCSS("background-image", /linear-gradient/);
      await expect(panels.nth(index)).toHaveCSS("background-size", /, 100% 100%$/);
    }
    await expect(panels.last()).toHaveCSS("text-align", "center");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    const { violations } = await new AxeBuilder({ page }).include(".our-story").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(dark ? "story-dark.png" : "story-light.png"), fullPage: true });
  }
});
