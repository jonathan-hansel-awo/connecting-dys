import { test, expect } from "@playwright/test";

test("condition links stay in the footer and the support artwork remains available", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.locator("#explore-dys, main .condition-artwork")).toHaveCount(0);
  const conditionNames = ["Dyspraxia", "Dyscalculia", "Dysgraphia", "Dyslexia"];
  const footerLinks = page.getByRole("navigation", { name: "Learning differences", exact: true }).getByRole("link");
  await expect(footerLinks).toHaveText(conditionNames);
  const destinations = conditionNames.map(name => `/${name.toLowerCase()}`);
  expect(await footerLinks.evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual(destinations);
  await page.goto("/support");
  const support = page.locator(".dys-connections-support");
  await expect(support.getByRole("navigation").getByRole("link")).toHaveText(conditionNames);
  const artwork = support.getByRole("img", { name: /four hand-drawn interconnected hearts/i });
  await artwork.scrollIntoViewIfNeeded();
  await expect.poll(() => artwork.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await support.screenshot({ path: info.outputPath("support-condition-artwork.png") });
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
