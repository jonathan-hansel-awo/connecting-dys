import { test, expect } from "@playwright/test";

test("illustrated condition cards link to the existing pages and fit the reading layout", async ({ page }, info) => {
  await page.goto("/");
  const cards = page.locator("#explore-dys li");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator("h3")).toHaveText(["Dyspraxia", "Dyscalculia", "Dysgraphia", "Dyslexia"]);
  await expect(cards.locator(".condition-artwork img")).toHaveCount(4);
  const destinations = await cards.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(destinations).toEqual(["/dyspraxia", "/dyscalculia", "/dysgraphia", "/dyslexia"]);
  await page.locator("#explore-dys").scrollIntoViewIfNeeded();
  await expect.poll(() => cards.locator("img").evaluateAll(images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator("#explore-dys").screenshot({ path: info.outputPath("illustrated-conditions.png") });
  await page.getByRole("button", { name: "Reading settings", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Reduce decorative motion", exact: true })).toBeChecked();
  await page.keyboard.press("Escape");
});

test("desktop puzzle is centred on the homepage and dedicated page", async ({ page }) => {
  test.skip((page.viewportSize()?.width || 0) <= 760, "Mobile keeps its existing compact flow.");
  for (const route of ["/", "/paths-to-belonging"]) {
    await page.goto(route);
    const board = page.locator(".paths-world");
    await expect(board).toBeVisible();
    const bounds = await board.boundingBox();
    expect(bounds).not.toBeNull();
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    expect(Math.abs(bounds!.x + bounds!.width / 2 - width / 2)).toBeLessThan(3);
  }
});
