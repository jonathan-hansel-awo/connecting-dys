import { test, expect } from "@playwright/test";

async function navFor(page: import("@playwright/test").Page) {
  const menu = page.locator(".nav-shell > summary");
  if (await menu.isVisible()) {
    if ((await page.locator(".nav-shell").getAttribute("open")) === null) await menu.click();
    return page.getByRole("navigation", { name: "Mobile navigation", exact: true });
  }
  return page.getByRole("navigation", { name: "Main navigation", exact: true });
}

test("grouped menu supports keyboard, Escape, outside dismissal and real route selection", async ({ page }) => {
  await page.goto("/");
  let nav = await navFor(page);
  const about = nav.locator(".nav-group").filter({ has: page.locator("summary", { hasText: /^About Us$/ }) });
  await about.locator("summary").press("Enter");
  await expect(about).toHaveAttribute("open", "");
  await about.getByRole("link", { name: "Founder’s Message", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(about).not.toHaveAttribute("open");
  await expect(about.locator("summary")).toBeFocused();
  await about.locator("summary").click();
  await page.locator(".site-header").click({ position: { x: 4, y: 4 } });
  await expect(page.locator(".site-navigation details[open]")).toHaveCount(0);
  nav = await navFor(page);
  await nav.locator("summary").filter({ hasText: /^About Us$/ }).click();
  await nav.getByRole("link", { name: "Our Story", exact: true }).click();
  await expect(page.locator("main:visible h1")).toHaveText("Our Story");
  await expect(page.locator("main:visible [data-source-id]")).toHaveCount(1);
  await expect(page.locator(".site-navigation details[open]")).toHaveCount(0);
});

test("all four DYS pages are reached from the menu and have their own illustrated content", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Dyspraxia", "Dyscalculia", "Dysgraphia", "Dyslexia"]) {
    const nav = await navFor(page);
    await nav.locator("summary").filter({ hasText: /^Explore DYS$/ }).click();
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("main:visible h1")).toHaveText(name);
    await expect(page.locator("main:visible .topic-art img")).toBeVisible();
    await expect(page.locator("main:visible .condition-sign-grid li")).toHaveCount(name === "Dyscalculia" ? 3 : 4);
    await expect(page.locator(".site-navigation details[open]")).toHaveCount(0);
  }
});

test("native dropdowns and topic routes also work without JavaScript", async ({ browser }, info) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: info.project.use.baseURL, viewport: info.project.use.viewport });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const nav = await navFor(page);
    await nav.locator("summary").filter({ hasText: /^About Us$/ }).click();
    await nav.locator("summary").filter({ hasText: /^Explore DYS$/ }).click();
    await expect(nav.locator("details[open]")).toHaveCount(1);
    await nav.getByRole("link", { name: "Dysgraphia", exact: true }).click();
    await expect(page.locator("main:visible h1")).toHaveText("Dysgraphia");
  } finally { await context.close(); }
});

test("About starts promptly and the welcome logo sits behind the title", async ({ page }, info) => {
  await page.goto("/about");
  const heading = page.locator(".about-page > .editorial-heading");
  await expect(page.getByRole("link", { name: "Back to home", exact: true })).toHaveCount(0);
  await expect(heading).toBeVisible();
  const gap = await heading.evaluate(el => el.getBoundingClientRect().top) - await page.locator(".about-page").evaluate(el => el.getBoundingClientRect().top);
  expect(gap).toBeLessThan(32);
  await expect(page.locator('[data-source-id="mission"] p')).toHaveCount(2);
  const sections = await page.locator("main:visible [data-source-id]").evaluateAll(elements => elements.map(el => el.getAttribute("data-source-id")));
  expect(sections).toEqual(["about-connecting-dys", "who-we-are", "why", "what-we-stand-for", "purpose", "mission", "vision"]);
  for (const dark of [false, true]) {
    await page.getByRole("button", { name: "Reading settings", exact: true }).click();
    await page.getByRole("checkbox", { name: "Dark mode", exact: true }).setChecked(dark);
    await page.keyboard.press("Escape");
    await expect(page.locator(".brand-link")).toHaveCSS("background-color", "rgb(32, 53, 77)");
    await page.screenshot({ path: info.outputPath(`about-${dark ? "dark" : "light"}.png`), fullPage: true });
  }
  await page.goto("/");
  await expect(page.locator("#hero-title")).toHaveText("Welcome toConnecting DYS");
  await expect(page.locator("[data-hero-backdrop]")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".hero-note, .hero-wordmark")).toHaveCount(0);
  const logo = await page.locator(".hero-dys-embrace").boundingBox();
  const title = await page.locator("#hero-title").boundingBox();
  expect(logo!.x).toBeLessThan(title!.x + title!.width);
  expect(logo!.x + logo!.width).toBeGreaterThan(title!.x);
  expect(logo!.y).toBeLessThan(title!.y + title!.height);
  expect(logo!.y + logo!.height).toBeGreaterThan(title!.y);
  await expect(page.locator(".footer-brand")).toHaveCSS("background-color", "rgb(32, 53, 77)");
});

test("reading panels share the icon band and emphasise standalone thoughts", async ({ page }, info) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Reading settings", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.fonts.ready);
  for (const dark of [false, true]) {
    await page.getByRole("button", { name: "Reading settings", exact: true }).click();
    await page.getByRole("checkbox", { name: "Dark mode", exact: true }).setChecked(dark);
    await page.keyboard.press("Escape");
    const panels = await page.locator("main:visible .copy-panel.has-edge-doodle").evaluateAll(elements => elements.flatMap(panel => {
      const icon = panel.querySelector(":scope > .edge-doodle");
      const text = panel.querySelector(":scope > h1, :scope > h2, :scope > h3, :scope > p");
      if (!icon || !text || !icon.getBoundingClientRect().width) return [];
      const image = icon.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(text);
      const collision = [...range.getClientRects()].some(rect =>
        rect.width > 0 && rect.height > 0 &&
        rect.left < image.right && rect.right > image.left &&
        rect.top < image.bottom && rect.bottom > image.top);
      return [{ topGap: text.getBoundingClientRect().top - image.top, collision }];
    }));
    expect(panels.length).toBeGreaterThan(5);
    for (const panel of panels) {
      expect(Math.abs(panel.topGap)).toBeLessThanOrEqual(4);
      expect(panel.collision).toBe(false);
    }
    const emphasis = await page.locator('[data-source-id="why"] .editorial-statement').first().evaluate(el => ({
      weight: Number(getComputedStyle(el).fontWeight),
      size: parseFloat(getComputedStyle(el).fontSize),
      body: parseFloat(getComputedStyle(document.querySelector('[data-source-id="why"] p:not([class])')!).fontSize),
    }));
    expect(emphasis.weight).toBeGreaterThanOrEqual(700);
    expect(emphasis.size).toBeGreaterThan(emphasis.body);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath(`compact-about-${dark ? "dark" : "light"}.png`), fullPage: true });
  }
  if ((page.viewportSize()?.width || 0) > 760) {
    const logo = await page.locator(".editorial-brand").boundingBox();
    const heading = await page.locator(".editorial-heading h1").boundingBox();
    expect(logo!.y).toBeLessThan(heading!.y);
  }
});

test("Get involved combines the illustration, forms and contact details", async ({ page }, info) => {
  await page.goto("/get-involved");
  await expect(page.locator("main:visible h1")).toHaveText("Get Involved");
  await expect(page.locator(".membership-page .community-scene img")).toBeVisible();
  await expect(page.locator("main:visible form")).toHaveCount(2);
  for (const form of await page.locator("main:visible form").all()) {
    await expect(form).toHaveAttribute("action", "mailto:info@conectingdys.org.uk");
  }
  for (const name of ["How to express interest", "This is an expression of interest.", "Join us in creating something meaningful.", "Who Can Join"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(0);
  }
  const contact = page.locator("main:visible #contact");
  await expect(contact.getByRole("link", { name: "info@conectingdys.org.uk", exact: true })).toHaveAttribute("href", "mailto:info@conectingdys.org.uk");
  await expect(contact).toContainText("Nottingham, United Kingdom");
  await expect(contact.locator(":scope > p")).toHaveCount(2);
  const useful = page.getByRole("navigation", { name: "Useful links", exact: true });
  await expect(useful.getByRole("link")).toHaveCount(3);
  for (const path of ["/support", "/accessibility", "/paths-to-belonging"]) {
    await expect(page.locator(`.site-navigation a[href="${path}"]`)).toHaveCount(0);
    await expect(useful.locator(`a[href="${path}"]`)).toHaveCount(1);
  }
  const positions = await page.getByRole("navigation", { name: "Footer navigation", exact: true }).locator("a").evaluateAll(elements => elements.map(el => ({ x: el.getBoundingClientRect().left, y: el.getBoundingClientRect().top })));
  expect(positions).toHaveLength(10);
  expect(positions[5].x).toBeGreaterThan(positions[0].x);
  expect(Math.abs(positions[5].y - positions[0].y)).toBeLessThanOrEqual(1);
  for (let i = 0; i < 5; i++) {
    expect(Math.abs(positions[i].x - positions[0].x)).toBeLessThanOrEqual(1);
    expect(Math.abs(positions[i + 5].x - positions[5].x)).toBeLessThanOrEqual(1);
  }
  await contact.getByRole("link", { name: "Make an enquiry" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.locator("main:visible h1")).toHaveText("Contact Us");
  await expect(page.getByRole("form", { name: "Make an enquiry" })).toBeVisible();
  await page.goto("/membership");
  await expect(page).toHaveURL(/\/get-involved#register-interest$/);
  await expect(page.locator("main:visible h1")).toHaveText("Get Involved");
  for (const route of ["/our-story", "/dysgraphia", "/about"]) {
    await page.goto(route);
    await expect(page.getByRole("link", { name: "Back to home", exact: true })).toHaveCount(0);
    const gap = await page.locator("main:visible h1").evaluate(el => el.getBoundingClientRect().top - document.querySelector("main")!.getBoundingClientRect().top);
    expect(gap).toBeLessThan(100);
  }
  await page.goto("/get-involved");
  await page.screenshot({ path: info.outputPath("get-involved-combined.png"), fullPage: true });
});

test("contact creates a reviewable draft without navigating away", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Make an enquiry" });
  await form.getByRole("button", { name: "Open email draft" }).click();
  await expect(form.getByRole("status")).toBeEmpty();
  await form.getByLabel("Name", { exact: true }).fill("Example visitor");
  await form.getByLabel("Email address", { exact: true }).fill("visitor@example.test");
  await form.getByLabel("Your enquiry", { exact: true }).selectOption("Partnership enquiry");
  await form.getByLabel("How would you like us to help?").fill("Could we collaborate on art & design?");
  await form.getByRole("button", { name: "Open email draft" }).click();
  await expect(form.getByRole("status")).toContainText("Your draft is ready");
  await form.locator("summary").click();
  const draft = new URL((await form.getByRole("link", { name: "Try opening the draft again" }).getAttribute("href"))!);
  expect(draft.protocol).toBe("mailto:");
  expect(draft.pathname).toBe("info@conectingdys.org.uk");
  expect(draft.searchParams.get("subject")).toBe("Partnership enquiry");
  expect(draft.searchParams.get("body")).toBe("Name: Example visitor\r\nEmail address: visitor@example.test\r\n\r\nCould we collaborate on art & design?");
  await expect(page).toHaveURL(/\/contact$/);
  await form.getByLabel("Name", { exact: true }).fill("Edited visitor");
  await expect(form.getByRole("status")).toBeEmpty();
});

test("policy cards offer native previews separately from their title links", async ({ page }, info) => {
  await page.goto("/policies");
  await expect(page.locator("main:visible h1")).toHaveText("Our Policies");
  expect(await page.locator("main:visible h1").evaluate(el => !!el.closest(".copy-panel"))).toBe(false);
  await expect(page.locator(".policy-artwork img")).toBeVisible();
  const cards = page.locator(".policy-card");
  await expect(cards).toHaveCount(9);
  for (const card of await cards.all()) {
    const disclosure = card.locator(".policy-preview");
    await expect(disclosure).not.toHaveAttribute("open");
    await expect(disclosure.locator("p")).not.toBeVisible();
    await expect(card.locator("h2 > a")).toHaveCount(1);
  }
  const first = cards.first();
  const preview = first.locator(".policy-preview");
  await preview.locator("summary").press("Enter");
  await expect(preview).toHaveAttribute("open", "");
  await expect(preview.locator("p")).toBeVisible();
  await preview.locator("summary").press("Enter");
  await expect(preview).not.toHaveAttribute("open");
  await page.screenshot({ path: info.outputPath("policy-grid-collapsed.png"), fullPage: true });
  await first.locator("h2 > a").click();
  await expect(page).toHaveURL(/\/safeguarding$/);
  expect(await page.locator("main:visible h1").evaluate(el => !!el.closest(".copy-panel"))).toBe(false);
  await expect(page.locator("details.policy-disclosure").first()).not.toHaveAttribute("open");
  await page.getByRole("button", { name: "Reading settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Dark mode", exact: true }).check();
  await page.keyboard.press("Escape");
  await page.goto("/policies");
  const darkPreview = page.locator(".policy-preview").first();
  await darkPreview.locator("summary").click();
  await expect(darkPreview.locator("p")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: info.outputPath("policy-grid-dark-expanded.png"), fullPage: true });
});

test("policy previews and links work without JavaScript", async ({ browser }, info) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: info.project.use.baseURL, viewport: info.project.use.viewport });
  try {
    const page = await context.newPage();
    await page.goto("/policies");
    const card = page.locator('[data-policy-card="privacy"]');
    await card.locator("summary").click();
    await expect(card.locator(".policy-preview p")).toBeVisible();
    await card.locator("h2 > a").click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.locator("main h1")).toHaveText("Privacy Notice & Data Protection Policy");
  } finally { await context.close(); }
});

test("organisation titles and varied artwork stay outside reading boxes", async ({ page }) => {
  await page.goto("/about");
  const titleStyle = await page.locator("main:visible h1").evaluate(el => { const style = getComputedStyle(el); return { size: style.fontSize, family: style.fontFamily, weight: style.fontWeight, lineHeight: style.lineHeight }; });
  for (const route of ["/our-story", "/founders-message", "/what-we-do", "/our-approach", "/values", "/our-community", "/families-and-carers", "/get-involved", "/contact", "/accessibility", "/paths-to-belonging", "/policies", "/privacy"]) {
    await page.goto(route);
    const title = page.locator("main:visible h1");
    expect(await title.evaluate(el => !!el.closest(".copy-panel")), route).toBe(false);
    expect(await title.evaluate(el => !!el.closest(".editorial-heading")), route).toBe(true);
    expect(await title.evaluate(el => { const style = getComputedStyle(el); return { size: style.fontSize, family: style.fontFamily, weight: style.fontWeight, lineHeight: style.lineHeight }; }), route).toEqual(titleStyle);
    expect(await title.evaluate(el => el.getBoundingClientRect().top - document.querySelector("main")!.getBoundingClientRect().top), route).toBeLessThan(100);
  }
  await page.goto("/get-involved");
  await expect(page.locator(".community-scene img")).toHaveAttribute("alt", /sharing stories, listening and welcoming/);
});
