import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";
import { backgrounds } from "../src/lib/preferences.ts";
import { aboutCopy, bridgeClosing } from "../src/content/about-copy.ts";
import { ourStory } from "../src/content/our-story.ts";

const fingerprints: Record<string, string> = JSON.parse(fs.readFileSync("tests/fixtures/supplied-copy-sha256.json", "utf8"));
const policySources = JSON.parse(fs.readFileSync("src/content/policy-source-keys.json", "utf8"));
type EditorialSection = { title: string; blocks: ({ type: "list"; items: string[] } | { type: "paragraph" | "heading"; text: string })[] };
const documentCopy: Record<string, EditorialSection> = JSON.parse(fs.readFileSync("src/content/document-copy.json", "utf8"));
const routeSources: Record<string, string[]> = {
  about: ["what-we-stand-for"],
  "why-we-exist": ["why"],
  "purpose-mission-vision": ["purpose", "mission", "vision"],
  "our-story": ["story"],
  "what-we-do": ["work-intro", ...Array.from({ length: 6 }, (_, i) => `work-${i + 1}`), "how-we-bring-it-together"],
  "our-approach": ["approach-intro", ...Array.from({ length: 5 }, (_, i) => `approach-${i + 1}`), "commitment"],
  values: ["values-summary", ...[..."BRIDGE"].map(letter => `value-${letter}`)],
  "get-involved": ["become-part-of-our-community", "support-our-community"],
  "get-involved/volunteer": ["volunteer", "your-experience"],
  "get-involved/community-activities": ["community-activities"],
  support: ["support-peer", "support-family", "support-workshops", "support-forums"],
  accessibility: ["accessibility"], confidentiality: ["confidentiality"],
  cookies: ["cookies-original"], disclaimer: ["disclaimer"], "data-retention": ["data-retention"],
  safeguarding: policySources.safeguarding, complaints: policySources.complaints, equality: policySources.equality,
  privacy: ["privacy-notice", ...policySources["privacy-policy"]],
};
const supplied = JSON.parse(fs.readFileSync("src/content/supplied-copy.json", "utf8"));
const brandCopy = (text: string) => text.replaceAll("connectingdys@gmail.com", "info@connectingdys.org.uk").replace(/\bDys\b/g, "DYS").replace(/\bConnecting DYS CIC\b/g, "Connecting DYS");
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
const conditionName = /\b(?:Dyslexia|Dyspraxia|Dyscalculia|Dysgraphia)\b/gi;
const conditionGroup = /\b(?:Dyslexia|Dyspraxia|Dyscalculia|Dysgraphia)\b(?:(?:,\s*(?:(?:and|or)\s+)?|\s+(?:and|or)\s+)(?:Dyslexia|Dyspraxia|Dyscalculia|Dysgraphia)\b){1,3}/gi;

function originalSourceText(panel: Element) {
  const nodes = [...panel.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,th,td")];
  for (const list of panel.querySelectorAll("ul")) {
    const entries = [...list.children].filter(node => /^(?:Dyslexia|Dyspraxia|Dyscalculia|Dysgraphia)\b/.test(node.textContent || ""));
    const dyslexia = entries.find(node => /^Dyslexia\b/.test(node.textContent || ""));
    if (entries.length > 1 && dyslexia) {
      const firstIndex = Math.min(...entries.map(node => nodes.indexOf(node)));
      nodes.splice(nodes.indexOf(dyslexia), 1); nodes.splice(firstIndex, 0, dyslexia);
    }
  }
  // Normalise only Marie’s authorised change in condition order. The stored
  // source fingerprints still protect every other word and punctuation mark.
  return normalize(nodes.map(node => node.textContent).join(" ")).replace(conditionGroup, group => {
    const names = group.match(conditionName)!;
    const restored = [...names.filter(name => name.toLowerCase() === "dyslexia"), ...names.filter(name => name.toLowerCase() !== "dyslexia")];
    let index = 0;
    return group.replace(conditionName, () => restored[index++]);
  });
}


test("full-length editorial and policy copy stays intact on its dedicated pages", () => {
  const seen = new Set<string>();
  for (const [route, sources] of Object.entries(routeSources)) {
    const dom = new JSDOM(fs.readFileSync(`.next/server/app/${route}.html`, "utf8"));
    const doc = dom.window.document;
    for (const source of sources) {
      const panel = doc.querySelector(`[data-source-id="${source}"]`);
      assert.ok(panel, `${route}: missing ${source}`);
      if (source === "story") {
        assert.equal(panel.querySelector("h1")?.textContent, ourStory.title);
        const boxes = [...panel.querySelectorAll(".copy-panel")];
        assert.equal(boxes.length, 6);
        assert.deepEqual(boxes.map(box => [...box.querySelectorAll("p, li")].map(node => node.textContent)),
          ourStory.panels.map(({ blocks }) => blocks.flatMap(block => block.items ?? [block.text])));
        assert.equal(boxes[3].querySelectorAll("ul > li").length, 4);
        assertLegacySection(panel, supplied[source], source, true);
        seen.add(source);
        continue;
      }
      const current = documentCopy[source];
      if (current) {
        const expected = [current.title, ...current.blocks.flatMap(block => block.type === "list" ? block.items : [block.text])];
        assert.deepEqual([...panel.querySelectorAll("h1,h2,h3,h4,p,li")].map(node => node.textContent), expected, `${route}: ${source}`);
      }
      const raw = supplied[source];
      if (raw) {
        assertLegacySection(panel, raw, source, !!current);
        seen.add(source);
      }
      if (panel.matches("details")) assert.ok(panel.querySelector(":scope > summary h2"), "collapsible policy has an accessible section title");
      assert.equal(panel.querySelectorAll("details").length, 0, "source text is not buried in nested disclosures");
      for (const box of panel.querySelectorAll(".copy-panel")) {
        assert.ok(box.querySelectorAll(":scope > p").length <= 1, `${route}/${source}: paragraphs must use separate boxes`);
      }
    }
    if (route === "values") assert.ok([...doc.querySelectorAll("main p")].some(node => node.textContent === bridgeClosing));
    if (route === "get-involved") {
      const contact = documentCopy["contact-intro"];
      assert.deepEqual([...doc.querySelectorAll("#contact > p")].slice(0, contact.blocks.length).map(node => node.textContent),
        contact.blocks.map(block => block.type === "list" ? block.items.join(" ") : block.text));
    }
    assert.ok(doc.querySelector("main .copy-panel"), `${route}: missing reading panels`);
    dom.window.close();
  }
  const omitted = ["home-intro", "home-stand", "home-conditions", "home-approach", "home-work", "home-who", "home-invitation", "home-footer", "about-intro", "different", "about-work", "goal-young", "who-join", "goal", "founder",
    "work-7", "work-8", "how", "approach-community", "approach-design", "approach-grow", "approach-social", "approach-awareness", "approach-infrastructure", "approach-gets", "approach-goals", "approach-intend"];
  assert.deepEqual(Object.keys(fingerprints).filter(key => !seen.has(key)).sort(), omitted.sort());
});

function assertLegacySection(panel: Element, raw: EditorialSection & { table?: string[][] }, source: string, superseded: boolean) {
  const doc = panel.ownerDocument;
  const expected = doc.createElement("section");
  const heading = doc.createElement("h2");
  heading.textContent = raw.title;
  expected.append(heading);
  const blocks = raw.blocks;
  for (const block of blocks) {
    if (block.type === "list") {
      const list = doc.createElement("ul");
      for (const item of block.items) {
        const li = doc.createElement("li"); li.textContent = item; list.append(li);
      }
      expected.append(list);
    } else {
      const node = doc.createElement(block.type === "heading" ? "h3" : "p");
      node.textContent = block.text; expected.append(node);
    }
  }
  if (raw.table) for (const row of raw.table) for (const cell of row) {
    const node = doc.createElement("td"); node.textContent = cell; expected.append(node);
  }
  assert.equal(createHash("sha256").update(originalSourceText(expected)).digest("hex"), fingerprints[source], `original source changed: ${source}`);
  if (superseded) return;
  const revised = aboutCopy[source as keyof typeof aboutCopy];
  if (revised) {
    assert.equal(panel.querySelector("h1,h2")?.textContent, revised.title);
    assert.deepEqual([...panel.querySelectorAll("p")].map(node => node.textContent), [...revised.paragraphs]);
  } else {
    for (const node of expected.querySelectorAll("h2,h3,p,li")) node.textContent = brandCopy(node.textContent || "");
    assert.equal(originalSourceText(panel), originalSourceText(expected), `unexpected copy change in ${source}`);
  }
}

function declarations(body: string) {
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(match => [match[1], match[2].trim()]));
}
function rgb(hex: string) { return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)); }
function luminance(channels: number[]) {
  return channels.map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
}
function contrast(a: number[], b: number[]) { const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (high + .05) / (low + .05); }

test("panel text and links meet AA contrast across every reading background and theme", () => {
  const css = fs.readFileSync("src/styles/content-panels.css", "utf8");
  const light = declarations(css.match(/:root\s*\{([^}]+)\}/)![1]);
  const dark = declarations(css.match(/html\[data-theme="dark"\]\s*\{([^}]+)\}/)![1]);
  for (const mode of ["light", "dark"]) {
    const tokens = mode === "dark" ? { ...light, ...dark } : light;
    for (const tone of ["blue", "teal", "amber", "coral", "cream"]) {
      const rules = [...css.matchAll(new RegExp(`(?:html\\[data-theme="dark"\\] )?\\.panel-${tone} \\{([^}]+)\\}`, "g"))];
      let mix = tokens["--panel-mix"];
      for (const rule of rules) {
        if (mode === "light" && rule[0].startsWith("html")) continue;
        mix = declarations(rule[1])["--panel-mix"] || mix;
      }
      const fraction = parseFloat(mix) / 100;
      for (const background of backgrounds) {
        const base = rgb(mode === "dark" ? background.darkValue : background.value);
        const tint = rgb(tokens[`--panel-${tone}`]);
        const fill = base.map((channel, i) => channel * (1 - fraction) + tint[i] * fraction);
        for (const kind of ["ink", "accent", "muted"]) {
          const ratio = contrast(rgb(tokens[`--panel-${kind}`]), fill);
          assert.ok(ratio >= 4.5, `${mode}/${background.label}/${tone}/${kind}: ${ratio.toFixed(2)}:1`);
        }
      }
    }
  }
});
