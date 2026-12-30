import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";
import axe from "axe-core";
import { aboutOverview } from "../src/content/about-copy.ts";

const root = process.cwd();
const built = path.join(root, ".next/server/app");
const routes = [
  "",
  "about",
  "our-story",
  "why-we-exist",
  "purpose-mission-vision",
  "paths-to-belonging",
  "what-we-do",
  "our-approach",
  "values",
  "support",
  
  "get-involved",
  "get-involved/volunteer",
  "get-involved/community-activities",
  "accessibility",
  "dyslexia",
  "dyspraxia",
  "dyscalculia",
  "dysgraphia",
   "policies", "privacy", "cookies", "safeguarding", "complaints",
  "equality", "confidentiality", "disclaimer", "data-retention",
];
function page(route = "") {
  return new JSDOM(
    fs.readFileSync(path.join(built, `${route || "index"}.html`), "utf8"),
    {
      url: `https://connecting-dys.example/${route}`,
      runScripts: "outside-only",
    },
  );
}

test("public pages have unique search snippets and share canonical URLs with the sitemap", () => {
  const sitemap = new JSDOM(fs.readFileSync(path.join(built, "sitemap.xml.body"), "utf8"), { contentType: "text/xml" });
  const home = page();
  const origin = new URL(home.window.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href).origin;
  const unlisted = new Set(["get-involved/volunteer", "get-involved/community-activities"]);
  const expected = routes.filter(route => !unlisted.has(route)).map(route => `${origin}/${route}`);
  assert.deepEqual([...sitemap.window.document.querySelectorAll("url > loc")].map(el => el.textContent).sort(), expected.sort());
  sitemap.window.close();
  home.window.close();

  const robots = fs.readFileSync(path.join(built, "robots.txt.body"), "utf8");
  assert.ok(robots.includes("User-Agent: *\nAllow: /\nDisallow: /api/\n"));
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));

  const descriptions = new Set<string>();
  for (const route of routes) {
    const dom = page(route);
    const { head, title } = dom.window.document;
    const meta = (selector: string) => head.querySelector(selector)?.getAttribute("content");
    const canonical = head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
    assert.equal(canonical.length, 1, route);
    assert.equal(new URL(canonical[0].href).href, `${origin}/${route}`, route);
    const description = meta('meta[name="description"]');
    assert.ok(description && !descriptions.has(description), route);
    descriptions.add(description);
    assert.equal(meta('meta[property="og:url"]'), canonical[0].getAttribute("href"), route);
    assert.equal(meta('meta[property="og:title"]'), title, route);
    assert.equal(meta('meta[property="og:description"]'), description, route);
    assert.equal(meta('meta[name="twitter:card"]'), "summary_large_image", route);
    const image = meta('meta[property="og:image"]');
    assert.ok(image && fs.existsSync(path.join("public", new URL(image).pathname)), route);
    assert.equal(meta('meta[name="twitter:image"]'), image, route);
    assert.equal(meta('meta[name="robots"]'), unlisted.has(route) ? "noindex, follow" : undefined, route);
    dom.window.close();
  }
});

test("homepage structured data connects the site and organisation on the canonical origin", () => {
  const dom = page();
  const doc = dom.window.document;
  const canonical = new URL(doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href);
  const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent || "");
  assert.equal(data["@context"], "https://schema.org");
  const [organisation, website] = data["@graph"];
  assert.equal(organisation["@type"], "Organization");
  assert.equal(organisation.legalName, "Connecting DYS CIC");
  assert.equal(organisation.url, canonical.href);
  assert.equal(organisation.logo, new URL("/images/dys-embrace-transparent.png", canonical).href);
  assert.equal(website["@type"], "WebSite");
  assert.equal(website.inLanguage, "en-GB");
  assert.equal(website.url, canonical.href);
  assert.equal(website.publisher["@id"], organisation["@id"]);
  dom.window.close();
});

test("previous logo sources remain intact and the selected word-heart identity is used consistently", () => {
  const hash = createHash("sha256")
    .update(fs.readFileSync("public/brand/connecting_dys_logo.png"))
    .digest("hex");
  assert.equal(
    hash,
    "bb68edef8faee420c861661d3b1f19e06db8c12dc17060d01a3deb4caba1112b",
  );
  assert.equal(
    createHash("sha256")
      .update(fs.readFileSync("public/brand/connecting-dys-embrace.png"))
      .digest("hex"),
    "a0126d9aa517efc994eb72af77d2eea45d580e1ba85fb2d8d0fdcc7d64875e6f",
    "approved header/hero symbol adaptation is unchanged",
  );
  const dom = page();
  const doc = dom.window.document;
  const logo = doc.querySelector(".brand-link img")!;
  const hero = doc.querySelector(".hero-dys-embrace img")!;
  assert.equal(new URL(logo.getAttribute("src")!, "https://example.com").searchParams.get("url"), "/images/dys-embrace-transparent.png");
  assert.equal(new URL(hero.getAttribute("src")!, "https://example.com").searchParams.get("url"), "/images/dys-embrace-transparent.png");
  assert.ok(doc.querySelector('link[rel="icon"]')?.getAttribute("href")?.includes("word-heart-favicon"));
  dom.window.close();

});

test("both journeys expose a named section and a first board before hydration", () => {
  for (const route of ["", "paths-to-belonging"]) {
    const dom = page(route);
    const section = dom.window.document.querySelector("[data-paths-section]")!;
    const title = section.querySelector("h2");
    assert.equal(title?.textContent, "Paths to Belonging");
    assert.equal(section.getAttribute("aria-labelledby"), title?.id);
    assert.ok(section.querySelector("noscript")?.textContent?.includes("need JavaScript"));
    assert.ok(section.querySelector("[data-paths-game]"));
    assert.ok(section.querySelector(".paths-world"));
    assert.ok([...section.querySelectorAll("button")].every((button) => button.disabled));
    assert.ok(dom.window.document.getElementById("site-footer"));
    dom.window.close();
  }
});

test("homepage uses the current section order and links", () => {
  const dom = page(); const doc = dom.window.document;
  assert.deepEqual([...doc.querySelectorAll("main > section")].map(s => s.getAttribute("aria-labelledby")),
    ["hero-title", "stand-title", "paths-title", "recognition-title", "support-title", "invitation-title"]);
  assert.equal(doc.querySelectorAll("main .difference-row, main [data-source-id], main .about-home").length, 0);
  assert.equal(doc.querySelectorAll(".hero-copy .copy-panel").length, 0, "the welcome is an open banner");
  assert.deepEqual([...doc.querySelectorAll(".hero .hero-actions a")].map(link => link.getAttribute("href")), ["/get-involved#register-interest"]);
  assert.deepEqual([...doc.querySelectorAll(".invitation .hero-actions a")].map(link => link.getAttribute("href")), ["/get-involved#register-interest", "/get-involved#contact"]);
  assert.ok(doc.querySelector(".hero-dys-embrace img"));
  assert.ok(doc.querySelector(".recognition-photo"));
  const conditionPaths = ["/dyspraxia", "/dyscalculia", "/dysgraphia", "/dyslexia"];
  assert.ok([...doc.querySelectorAll("main a[href]")].every(link => !conditionPaths.includes(link.getAttribute("href")!)));
  assert.deepEqual([...doc.querySelectorAll('footer nav[aria-label="Learning differences"] a')].map(link => link.getAttribute("href")), conditionPaths);
  const beliefImages = [...doc.querySelectorAll<HTMLImageElement>(".home-principles .principle-art img")];
  assert.deepEqual(beliefImages.map(image => new URL(image.src).searchParams.get("url")), Array(4).fill("/images/principles-atlas.png"));
  assert.equal(doc.querySelectorAll("main > [data-paths-section]").length, 1);
  assert.ok(doc.querySelector(".recognition-figure figcaption")?.textContent?.includes("Background edited for privacy"));
  assert.equal(doc.querySelectorAll("header .settings-trigger").length, 0);
  assert.equal(doc.querySelectorAll('.reading-toolbar .settings-trigger[aria-haspopup="dialog"]').length, 1);
  assert.equal(doc.querySelectorAll('dialog input[type="checkbox"]').length, 3);
  assert.equal(doc.querySelectorAll(".hero-recess-shape").length, 0);
  dom.window.close();
});

test("story and why we exist stand alone; all four topic pages have local explanations", () => {
  for (const [route, source] of [["our-story", "story"], ["why-we-exist", "why"]]) {
    const dom = page(route);
    assert.deepEqual([...dom.window.document.querySelectorAll("main [data-source-id]")].map(s => s.getAttribute("data-source-id")), [source]);
    assert.ok(dom.window.document.querySelector("main :is(.editorial-art, .editorial-brand) img"));
    dom.window.close();
  }
  for (const route of ["dyspraxia", "dyscalculia", "dysgraphia", "dyslexia"]) {
    const dom = page(route); const doc = dom.window.document;
    assert.ok(doc.querySelector(".topic-art img"));
    assert.ok(doc.querySelector("#difference-about"));
    assert.equal(doc.querySelectorAll(".condition-sign-grid li").length, route === "dyscalculia" ? 3 : 4);
    assert.equal(doc.querySelectorAll('main a[href*="base44"]').length, 0);
    dom.window.close();
  }
});

test("both menus keep their link order and the hidden Founder’s Message URL still redirects", () => {
  const dom = page();
  const { document } = dom.window;
  const menu = document.querySelector(".mobile-site-menu")!;
  assert.equal(menu.querySelector(":scope > summary")?.textContent, "Menu");
  assert.equal(menu.hasAttribute("open"), false);
  const navs = document.querySelectorAll('nav[aria-label="Main navigation"]');
  assert.equal(navs.length, 2);
  for (const nav of navs) {
    assert.deepEqual([...nav.children].map(el => el.tagName === "DETAILS" ? el.querySelector("summary")!.textContent : el.textContent),
      ["Home", "About", "Dyspraxia", "Dyscalculia", "Dysgraphia", "Dyslexia", "Get involved"]);
    assert.deepEqual([...nav.querySelectorAll(":scope > a")].map(a => a.getAttribute("href")),
      ["/", "/dyspraxia", "/dyscalculia", "/dysgraphia", "/dyslexia", "/get-involved"]);
    const groups = [...nav.querySelectorAll(":scope > details")];
    assert.deepEqual(groups.map(group => [...group.querySelectorAll("a")].map(a => a.getAttribute("href"))), [
      ["/our-story", "/about", "/what-we-do", "/our-approach", "/values", "/policies"],
    ]);
    assert.ok(groups.every(group => !group.hasAttribute("open")));
  }
  assert.equal(document.querySelector('a[href="/founders-message"]'), null);
  const { status, headers } = JSON.parse(fs.readFileSync(path.join(built, "founders-message.meta"), "utf8"));
  assert.equal(status, 307);
  assert.equal(headers.location, "/our-story");
  dom.window.close();
});

test("purpose, mission and vision are in order on their own page", () => {
  const dom = page("purpose-mission-vision");
  const content = dom.window.document.querySelector("main")!;
  assert.equal(content.querySelector("h1")!.textContent, "Our Purpose, Mission and Vision");
  assert.deepEqual([...content.querySelectorAll(".source-section")].map(s => s.getAttribute("data-source-id")), ["purpose", "mission", "vision"]);
  assert.equal(content.querySelectorAll(".copy-panel").length, 9);
  assert.equal(content.querySelector('[data-source-id="mission"]')!.querySelectorAll("p").length, 2);
  assert.ok(content.querySelector(".editorial-art img"));
  dom.window.close();
});

test("production routes have complete semantic content without JavaScript", () => {
  for (const route of routes) {
    const dom = page(route);
    const doc = dom.window.document;
    assert.equal(doc.querySelectorAll("main").length, 1, route);
    assert.equal(doc.querySelectorAll("main [data-doodle-anchor]").length, 1, `${route}: decoration must mount inside its own streamed page`);
    assert.equal(doc.querySelectorAll("h1").length, 1, route);
    assert.equal(doc.documentElement.lang, "en-GB", route);
    assert.ok(doc.title.includes("Connecting DYS"), route);
    assert.ok(doc.querySelector('#main-content[tabindex="-1"]'), route);
    assert.ok(
      doc.body.textContent?.includes("A home for every DYS mind."),
      route,
    );
    assert.equal(doc.querySelectorAll("img:not([alt])").length, 0, route);
    // An empty src was the original brand defect; also verify optimized image inputs.
    for (const img of doc.querySelectorAll("img")) {
      const url = new URL(img.src);
      const asset =
        url.pathname === "/_next/image"
          ? url.searchParams.get("url")
          : url.pathname;
      assert.ok(
        asset && fs.existsSync(path.join(root, "public", asset)),
        `${route}: ${asset}`,
      );
    }
    const headings = [...doc.querySelectorAll("h1,h2,h3")].filter(
      (h) => !h.closest("dialog, #cookie-notice"),
    );
    let previous = 0;
    for (const h of headings) {
      const level = Number(h.tagName[1]);
      assert.ok(
        level <= previous + 1,
        `${route}: skipped level at ${h.textContent}`,
      );
      previous = level;
    }
    dom.window.close();
  }
});

test("all internal route links and fragments resolve in production HTML", () => {
  for (const route of routes) {
    const dom = page(route);
    for (const link of dom.window.document.querySelectorAll("a[href]")) {
      const url = new URL(link.getAttribute("href")!, dom.window.location.href);
      if (url.origin !== dom.window.location.origin) continue;
      if (url.pathname.startsWith("/documents/")) {
        assert.ok(fs.statSync(path.join(root, "public", url.pathname)).size > 1000, `${route}: missing download ${url.pathname}`);
        continue;
      }
      const destination = decodeURIComponent(url.pathname)
        .replace(/^\//, "")
        .replace(/\/$/, "");
      assert.ok(
        routes.includes(destination),
        `${route}: unknown route ${url.pathname}`,
      );
      if (url.hash) {
        const target = page(destination);
        assert.ok(
          target.window.document.getElementById(
            decodeURIComponent(url.hash.slice(1)),
          ),
          `${route}: missing ${url.hash}`,
        );
        target.window.close();
      }
    }
    dom.window.close();
  }
});

test("new content removes personal attribution and provides on-page membership interest forms", () => {
  for (const route of routes) {
    const dom = page(route);
    assert.doesNotMatch(dom.window.document.body.textContent || "", /\bMarie\b|\bJohnson\b|hello@connectingdys\.org|\[Insert/i, route);
    assert.ok(dom.window.document.querySelector('a[href="/policies"]'), route);
    assert.ok(dom.window.document.querySelector('a[href="/cookies"]'), route);
    dom.window.close();
  }
  const membership = page("get-involved");
  assert.equal(membership.window.document.querySelectorAll('main a[download]').length, 0);
  assert.equal(membership.window.document.querySelectorAll("main form").length, 2);
  assert.doesNotMatch(membership.window.document.querySelector("main")!.textContent!, /download|nothing is submitted/i);
  for (const form of membership.window.document.querySelectorAll("main form")) {
    assert.equal(form.getAttribute("action"), "/api/form-submissions");
    assert.equal(form.getAttribute("method"), "post", "no-JS fallback must never put personal data in a page URL");
    assert.ok(form.querySelector('input[name="acknowledgement"][required]'));
    assert.ok(form.querySelector('button[type="submit"][disabled]'), "no-JS users have the direct email link");
  }
  assert.match(membership.window.document.querySelector("main")!.textContent!, /expression of interest only/);
  assert.match(membership.window.document.querySelector("main")!.textContent!, /If you are aged 13–15:/);
  assert.match(membership.window.document.querySelector("main")!.textContent!, /If you are aged 16–17:/);
  assert.equal(membership.window.document.querySelector("#contact a")?.getAttribute("href"), "mailto:info@connectingdys.org.uk");
  membership.window.close();
  const volunteer = page("get-involved/volunteer");
  const volunteerForm = volunteer.window.document.querySelector("main form")!;
  assert.equal(volunteerForm.getAttribute("action"), "/api/form-submissions");
  assert.deepEqual([...volunteerForm.querySelectorAll("[required]")].map(field => field.getAttribute("name")), ["fullName", "email", "motivation"]);
  volunteer.window.close();
});

test("pre-paint bootstrap applies all fonts and saved reading choices", () => {
  for (const font of [
    "Open Sans",
    "Arial",
    "Verdana",
    "Atkinson Hyperlegible",
    "OpenDyslexic",
  ]) {
    const dom = page();
    dom.window.localStorage.setItem(
      "connecting-dys-reading-settings",
      JSON.stringify({
        font,
        size: 26,
        lineHeight: 2,
        letterSpacing: 0.12,
        background: "#FFFFFF",
        reduceMotion: true,
      }),
    );
    const bootstrap = [...dom.window.document.scripts].find((s) =>
      s.textContent?.startsWith("try{"),
    );
    assert.ok(bootstrap, "production bootstrap exists");
    vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
    const doc = dom.window.document.documentElement;
    assert.ok(
      doc.style
        .getPropertyValue("--reading-font")
        .includes(font === "Open Sans" ? "--font-open-sans" : font),
    );
    assert.equal(doc.style.getPropertyValue("--reading-size"), "26px");
    assert.equal(doc.style.getPropertyValue("--reading-background"), "#FFFFFF");
    assert.equal(doc.dataset.reduceMotion, "true");
    assert.equal(doc.dataset.spacious, "true");
    dom.window.close();
  }
});

test("malformed, hostile and unavailable storage cannot break first paint", () => {
  for (const saved of [
    "broken-json",
    "null",
    "42",
    JSON.stringify({
      font: "__proto__",
      size: 1e99,
      lineHeight: -4,
      letterSpacing: "oops",
      background: "url(javascript:alert(1))",
      reduceMotion: "true",
    }),
  ]) {
    const dom = page();
    dom.window.localStorage.setItem("connecting-dys-reading-settings", saved);
    const bootstrap = [...dom.window.document.scripts].find((s) =>
      s.textContent?.startsWith("try{"),
    )!;
    assert.doesNotThrow(() =>
      vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext()),
    );
    assert.equal(dom.window.document.documentElement.dataset.js, "true");
    assert.equal(
      dom.window.document.documentElement.dataset.reduceMotion,
      "true",
    );
    assert.ok(
      !dom.window.document.documentElement.style.cssText.includes("javascript"),
    );
    dom.window.close();
  }
  const dom = page();
  Object.defineProperty(dom.window, "localStorage", {
    get() {
      throw new Error("Storage denied");
    },
  });
  const bootstrap = [...dom.window.document.scripts].find((s) =>
    s.textContent?.startsWith("try{"),
  )!;
  assert.doesNotThrow(() =>
    vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext()),
  );
  assert.equal(dom.window.document.documentElement.dataset.js, "true");
  assert.equal(dom.window.document.documentElement.dataset.texture, "on");
  dom.window.close();
});

test("texture migrates safely and restores before paint without changing reading choices", () => {
  for (const texture of [undefined, true, false, "off", null, 0]) {
    for (const font of ["Open Sans", "Arial", "Verdana", "Atkinson Hyperlegible", "OpenDyslexic"]) {
      for (const background of ["#FCF7ED", "#FFFFFF", "#EBF4FA", "#FFF0E4"]) {
        const dom = page();
        dom.window.localStorage.setItem("connecting-dys-reading-settings", JSON.stringify({
          font, background, texture, size: 26, lineHeight: 2, letterSpacing: 0.12, reduceMotion: true,
        }));
        const bootstrap = [...dom.window.document.scripts].find((s) => s.textContent?.startsWith("try{"))!;
        vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
        const html = dom.window.document.documentElement;
        assert.equal(html.dataset.texture, texture === false ? "off" : "on");
        assert.equal(html.dataset.textureStyle, "plaster", "legacy settings use the default texture");
        assert.equal(html.dataset.reduceMotion, "true");
        assert.equal(html.dataset.spacious, "true");
        assert.equal(html.style.getPropertyValue("--reading-background"), background);
        assert.equal(html.style.getPropertyValue("--reading-size"), "26px");
        assert.ok(html.style.getPropertyValue("--reading-font").includes(font === "Open Sans" ? "--font-open-sans" : font));
        dom.window.close();
      }
    }
  }
});

test("texture styles validate before paint, including Off and hostile stored values", () => {
  for (const textureStyle of ["paper", "linen", "plaster", "url(https://example.com)", "__proto__", null, 5]) {
    for (const texture of [true, false]) {
      const dom = page();
      dom.window.localStorage.setItem("connecting-dys-reading-settings", JSON.stringify({ texture, textureStyle, background: "#EBF4FA", font: "Verdana" }));
      const bootstrap = [...dom.window.document.scripts].find((s) => s.textContent?.startsWith("try{"))!;
      vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
      const html = dom.window.document.documentElement;
      assert.equal(html.dataset.textureStyle, ["paper", "linen", "plaster"].includes(textureStyle as string) ? textureStyle : "plaster");
      assert.equal(html.dataset.texture, texture ? "on" : "off");
      assert.equal(html.style.getPropertyValue("--reading-background"), "#EBF4FA");
      dom.window.close();
    }
  }
});

test("axe finds no detectable WCAG A/AA structural violations in rendered routes", async () => {
  for (const route of routes) {
    const dom = page(route);
    vm.runInContext(axe.source, dom.getInternalVMContext());
    // jsdom has no layout/rendering engine. Contrast and visual reflow require browser QA.
    const result = await (dom.window as unknown as { axe: typeof axe }).axe.run(
      dom.window.document,
      {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
        },
        rules: { "color-contrast": { enabled: false } },
      },
    );
    assert.equal(
      result.violations.length,
      0,
      `${route}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
    );
    dom.window.close();
  }
});

test("brand reading text combinations meet AA contrast on every background preset", () => {
  const luminance = (hex: string) => {
    const rgb = hex
      .replace("#", "")
      .match(/../g)!
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const ratio = (a: string, b: string) => {
    const x = luminance(a),
      y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const css = fs.readFileSync("src/app/globals.css", "utf8");
  const token = (name: string) =>
    css.match(new RegExp(`--brand-${name}:\\s*(#[a-fA-F0-9]{6})`))![1];
  for (const background of [
    token("cream"),
    "#FFFFFF",
    "#EBF4FA",
    "#FFF0E4",
    "#e9efea",
    "#f0e5d5",
  ]) {
    for (const foreground of [token("navy"), token("teal")])
      assert.ok(
        ratio(foreground, background) >= 4.5,
        `${foreground} on ${background}`,
      );
  }
  assert.ok(ratio("#FFFFFF", token("teal")) >= 4.5);
  assert.ok(ratio(token("amber"), token("navy")) >= 4.5);
});

test("material grain and button highlight retain conservative AA text contrast", () => {
  const rgb = (hex: string) => hex.replace("#", "").match(/../g)!.map((v) => parseInt(v, 16) / 255);
  const mix = (base: number[], overlay: number[], alpha: number) => base.map((v, i) => v * (1 - alpha) + overlay[i] * alpha);
  const luminance = (c: number[]) => c.map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a: number[], b: number[]) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
  // Bound all three tiles by 0.08 alpha at entirely black/white. Paper is .08;
  // linen uses .06 white / at most .055 dark and plaster is at most .042. Button sheen adds at most 0.04 white. No layout/axe claim.
  const darkest = (c: number[]) => mix(c, [0, 0, 0], 0.08);
  const lightest = (c: number[]) => mix(c, [1, 1, 1], 0.08);
  for (const paper of ["#FCF7ED", "#FFFFFF", "#EBF4FA", "#FFF0E4"]) {
    for (const ink of ["#20354D", "#146C78", "#4E5E6E"])
      assert.ok(ratio(rgb(ink), darkest(rgb(paper))) >= 4.5, `${ink} on textured ${paper}`);
  }
  assert.ok(ratio(rgb("#FFFFFF"), lightest(mix(rgb("#146C78"), [1, 1, 1], 0.04))) >= 4.5);
  for (const scene of ["#20354D", "#063F51", "#146C78", "#294D5B", "#284B54"])
    assert.ok(ratio(rgb("#FCF7ED"), lightest(rgb(scene))) >= 4.5, `cream on textured ${scene}`);
  for (const scene of ["#294D5B", "#284B54"])
    assert.ok(ratio(rgb("#F5D49D"), lightest(rgb(scene))) >= 4.5, `amber on textured ${scene}`);
});

test("optional fonts are real local assets and are not eagerly preloaded", () => {
  const dom = page();
  for (const href of [
    "public/fonts/OpenDyslexic-Regular.woff2",
    "public/fonts/OpenDyslexic-Bold.woff2",
    "public/fonts/atkinson-hyperlegible-regular.woff2",
    "public/fonts/atkinson-hyperlegible-bold.woff2",
  ]) {
    assert.ok(fs.statSync(href).size > 1000, href);
  }
  for (const preload of dom.window.document.querySelectorAll(
    'link[rel="preload"][as="font"]',
  )) {
    assert.ok(
      !/OpenDyslexic|atkinson/i.test(preload.getAttribute("href") || ""),
    );
  }
  dom.window.close();
});

test("dark mode restores before paint, validates old storage and preserves the light reading choice", () => {
  for (const darkMode of [true, false, undefined, "true", null]) {
    for (const [background, dark] of [["#FCF7ED", "#162938"], ["#FFFFFF", "#122330"], ["#EBF4FA", "#1B3044"], ["#FFF0E4", "#2B292B"]]) {
      const dom = page();
      const saved = { darkMode, background, texture: false, font: "Verdana", size: 26, lineHeight: 2, letterSpacing: .12 };
      dom.window.localStorage.setItem("connecting-dys-reading-settings", JSON.stringify(saved));
      const bootstrap = [...dom.window.document.scripts].find((s) => s.textContent?.startsWith("try{"))!;
      vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
      const html = dom.window.document.documentElement;
      assert.equal(html.dataset.theme, darkMode === true ? "dark" : "light");
      assert.equal(html.style.colorScheme, darkMode === true ? "dark only" : "light only");
      assert.equal(dom.window.document.querySelector('meta[name="color-scheme"]')?.getAttribute("content"), "only light", "SSR hint stays stable through hydration; live scheme is CSS-owned");
      assert.equal(html.style.getPropertyValue("--reading-background"), darkMode === true ? dark : background);
      assert.equal(html.dataset.texture, "off");
      assert.equal(html.dataset.spacious, "true");
      assert.deepEqual(JSON.parse(dom.window.localStorage.getItem("connecting-dys-reading-settings")!), JSON.parse(JSON.stringify(saved)), "pre-paint restore never rewrites saved choices");
      dom.window.close();
    }
  }
});


test("About Us introduces Connecting DYS and links to the separate pages", () => {
  const dom = page("about");
  const main = dom.window.document.querySelector("main")!;
  assert.equal(main.querySelector("h1")!.textContent, "About Us");
  assert.deepEqual([...main.querySelectorAll(":scope > .editorial-heading p, :scope > .copy-panels p")].map(node => node.textContent), [...aboutOverview]);
  assert.equal(main.querySelector("#what-we-stand-for")?.textContent, "What We Stand For");
  assert.deepEqual([...main.querySelectorAll("nav a")].map(link => link.getAttribute("href")),
    ["/our-story", "/why-we-exist", "/purpose-mission-vision", "/values", "/policies"]);
  dom.window.close();
});

test("dyslexia follows the other conditions in navigation and condition lists", () => {
  for (const route of routes) {
    const dom = page(route); const doc = dom.window.document;
    const links = [...doc.querySelectorAll('nav[aria-label="Learning differences"] a')];
    assert.equal(links.at(-1)!.getAttribute("href"), "/dyslexia", route);
    for (const list of doc.querySelectorAll("main ul")) {
      const entries = [...list.children].filter(node => /^(?:Dyslexia|Dyspraxia|Dyscalculia|Dysgraphia)\b/.test(node.textContent || ""));
      if (entries.length > 1 && entries.some(node => /^Dyslexia\b/.test(node.textContent || ""))) assert.match(entries.at(-1)!.textContent || "", /^Dyslexia\b/, route);
    }
    dom.window.close();
  }
});


test("Our Story uses the word-heart logo and policy disclosures stay native", () => {
  const story = page("our-story");
  const doc = story.window.document;
  const images = [...doc.querySelectorAll("main img")].map(img => new URL(img.getAttribute("src")!, "https://example.com").searchParams.get("url"));
  assert.deepEqual(images, ["/images/dys-embrace-transparent.png"]);
  assert.equal(doc.querySelectorAll(".our-story-panels .edge-doodle").length, 0);
  story.window.close();
  for (const route of ["privacy", "safeguarding", "complaints", "equality", "cookies", "confidentiality"]) {
    const dom = page(route);
    const panels = [...dom.window.document.querySelectorAll("details.policy-disclosure")];
    assert.ok(panels.length > 0, route);
    assert.ok(panels.every(panel => panel.querySelector(":scope > summary h2")), route);
    assert.ok(panels.every(panel => !panel.hasAttribute("open")), `${route}: compact on first paint`);
    dom.window.close();
  }
});

test("corner illustrations stay decorative, complete and matched to their subject", () => {
  const why = page("why-we-exist");
  const purpose = page("purpose-mission-vision");
  const expected = { why: "connection", mission: "path", vision: "bridge" };
  for (const [source, motif] of Object.entries(expected)) {
    const doc = (source === "why" ? why : purpose).window.document;
    const doodle = doc.querySelector(`[data-source-id="${source}"] .edge-doodle`)!;
    assert.ok(doodle, source);
    assert.equal(doodle.getAttribute("data-edge-motif"), motif);
    assert.equal(doodle.getAttribute("aria-hidden"), "true");
    assert.equal(doodle.querySelectorAll("a,button,text,title,[tabindex]").length, 0);
    assert.equal(doodle.querySelector("svg")?.getAttribute("focusable"), "false");
    assert.equal(doodle.parentElement?.firstElementChild, doodle, "the dedicated decoration row precedes all prose");
  }
  assert.ok(why.window.document.querySelector(".edge-doodle svg [opacity]"), "duotone illustrations include their secondary colour layer");
  why.window.close();
  purpose.window.close();
  for (const route of ["about", "our-story", "why-we-exist", "purpose-mission-vision", "our-approach", "what-we-do", "values", "support", "get-involved",   "accessibility", "dyspraxia", "dyscalculia", "dysgraphia", "dyslexia", "policies", "privacy", "safeguarding", "data-retention"]) {
    const dom = page(route);
    for (const panel of dom.window.document.querySelectorAll("main .copy-panel:not(.condition-sign-grid > li, .our-story-panels > .copy-panel)")) {
      assert.equal(panel.querySelectorAll(":scope > .edge-doodle, :scope > summary > .edge-doodle").length, 1, `${route}: every content box has one corner illustration`);
    }
    for (const doodle of dom.window.document.querySelectorAll(".edge-doodle")) {
      assert.equal(doodle.getAttribute("aria-hidden"), "true", route);
      assert.equal(doodle.querySelectorAll("a,button,text,title,[tabindex]").length, 0, route);
    }
    dom.window.close();
  }
  const home = page("");
  assert.equal(home.window.document.querySelectorAll(".edge-doodle").length, 0, "corner illustrations stay on internal pages");
  home.window.close();
});


test("the Lordicon experiment uses the five verified free doodles with credit and unique references", () => {
  const dom = page("why-we-exist");
  const doc = dom.window.document;
  const lordicons = [...doc.querySelectorAll('svg[data-icon-provider="lordicon"]')];
  assert.ok(lordicons.length > 0);
  const freeIds = new Set(["20-heart", "63-home", "112-book-bookmark", "1827-growing-plant", "981-avatars-chatting"]);
  for (const svg of lordicons) {
    assert.ok(freeIds.has(svg.getAttribute("data-lordicon-id")!));
    assert.equal(svg.querySelectorAll("script,foreignObject,animate,animateTransform,iframe").length, 0);
    for (const el of svg.querySelectorAll("[clip-path],[mask],[filter],[href]")) {
      for (const attr of ["clip-path", "mask", "filter", "href"]) {
        const ref = el.getAttribute(attr)?.match(/#([^\)]+)/)?.[1];
        if (ref) assert.ok([...svg.querySelectorAll("[id]")].some(target => target.id === ref), `${attr}: reference stays within this icon`);
      }
    }
  }
  const allIds = [...doc.querySelectorAll("[id]")].map(el => el.id);
  assert.equal(new Set(allIds).size, allIds.length, "repeated doodles have isolated masks and clip paths");
  assert.ok(doc.querySelector('footer a[href="https://lordicon.com/"]')?.textContent?.includes("Lordicon"));
  dom.window.close();
});

test("company registration stays in the footer and the public brand is uppercase", () => {
  for (const route of routes) {
    const dom = page(route); const doc = dom.window.document;
    const main = doc.querySelector("main")!.cloneNode(true) as HTMLElement;
    main.querySelectorAll('script[type="application/ld+json"]').forEach(script => script.remove());
    const mainText = main.textContent || "";
    assert.doesNotMatch(mainText, /Company Number: 16833399/, route);
    if (route !== "our-story") assert.doesNotMatch(mainText, /\bConnecting DYS CIC\b/, route);
    assert.ok(!/\bConnecting Dys\b/.test(doc.body.textContent || ""), route);
    assert.match(doc.querySelector(".footer-registration")!.textContent || "", /Connecting DYS CIC is a community-led organisation based in Nottingham, United Kingdom\.Company Number: 16833399 • Registered in England and Wales\./);
    assert.ok(doc.querySelector(".footer-brand img"));
    dom.window.close();
  }
});

test("every internal page title uses the open editorial heading", () => {
  for (const route of routes.filter(Boolean)) {
    const dom = page(route);
    const title = dom.window.document.querySelector("main h1")!;
    assert.equal(title.closest(".copy-panel"), null, route);
    assert.ok(title.closest(".editorial-heading"), route);
    dom.window.close();
  }
});

test("motion defaults apply before paint and an explicit saved opt-in is preserved", () => {
  for (const [saved, expected] of [[null, "true"], [{}, "true"], [{ reduceMotion: false }, "false"], [{ reduceMotion: true }, "true"] ] as const) {
    const dom = page();
    dom.window.localStorage.setItem("connecting-dys-reading-settings", JSON.stringify(saved));
    const bootstrap = [...dom.window.document.scripts].find(s => s.textContent?.startsWith("try{"))!;
    vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
    assert.equal(dom.window.document.documentElement.dataset.reduceMotion, expected);
    dom.window.close();
  }
});

test("condition copy is complete and verbatim from the approved reference", () => {
  const reference = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/legacy-condition-copy.json"), "utf8"));
  for (const [slug, detail] of Object.entries(reference) as [string, { introduction: string; aboutHeading: string; about: string; signs: string[]; education: string; social: string; work: string; strengths: string[]; challenges: string[]; prevalence: string }][]) {
    const dom = page(slug), doc = dom.window.document;
    assert.equal(doc.querySelector(".topic-heading p")!.textContent, detail.introduction);
    assert.equal(doc.querySelector("#difference-about")!.textContent, detail.aboutHeading);
    assert.equal(doc.querySelector("#difference-about")!.nextElementSibling!.textContent, detail.about);
    assert.deepEqual([...doc.querySelectorAll(".condition-sign-grid li")].map(el => el.textContent), detail.signs);
    assert.deepEqual([...doc.querySelectorAll(".condition-impact-list p")].map(el => el.textContent), [detail.education, detail.social, detail.work]);
    assert.deepEqual([...doc.querySelectorAll("#strengths-title + ul li")].map(el => el.textContent), detail.strengths);
    assert.deepEqual([...doc.querySelectorAll("#challenges-title + ul li")].map(el => el.textContent), detail.challenges);
    assert.equal(doc.querySelector(".condition-prevalence p")!.textContent, detail.prevalence);
    dom.window.close();
  }
});
test("interest forms start collapsed in native disclosures and welcome uses a decorative background", () => {
  const interest = page("get-involved");
  const disclosures = [...interest.window.document.querySelectorAll("details.membership-disclosure")];
  assert.equal(disclosures.length, 2);
  assert.ok(disclosures.every(el => !el.hasAttribute("open") && el.querySelector("summary") && el.querySelector("form")));
  interest.window.close();
  const home = page();
  assert.equal(home.window.document.querySelector("#hero-title")!.textContent, "Welcome to Connecting DYS");
  assert.equal(home.window.document.querySelector("#recognition-title")!.textContent, "A Place to Belong");
  assert.equal(home.window.document.querySelectorAll(".hero-note,.hero-wordmark").length, 0);
  assert.equal(home.window.document.querySelector("[data-hero-backdrop]")!.getAttribute("aria-hidden"), "true");
  assert.equal(home.window.document.querySelectorAll(".home-building .home-nested-panel .nested-panel").length, 2);
  assert.deepEqual([...home.window.document.querySelectorAll(".home-building .building-columns ul")].map(list => list.children.length), [5, 5]);
  home.window.close();
});

test("fresh and incomplete preferences use Verdana, 20px, comfortable spacing and plaster before paint", () => {
  for (const saved of [null, {}, { font: "invalid", size: "20", textureStyle: "invalid" }]) {
    const dom = page();
    if (saved !== null) dom.window.localStorage.setItem("connecting-dys-reading-settings", JSON.stringify(saved));
    const bootstrap = [...dom.window.document.scripts].find(s => s.textContent?.startsWith("try{"))!;
    vm.runInContext(bootstrap.textContent!, dom.getInternalVMContext());
    const html = dom.window.document.documentElement;
    assert.equal(html.style.getPropertyValue("--reading-font"), "Verdana, Geneva, sans-serif");
    assert.equal(html.style.getPropertyValue("--reading-heading-font"), "Verdana, Geneva, sans-serif");
    assert.equal(html.style.getPropertyValue("--reading-size"), "20px");
    assert.equal(html.style.getPropertyValue("--reading-line-height"), "1.65");
    assert.equal(html.style.getPropertyValue("--reading-letter-spacing"), "0.01em");
    assert.equal(html.dataset.textureStyle, "plaster");
    assert.equal(html.dataset.spacious, "false");
    dom.window.close();
  }
});
