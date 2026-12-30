import { organisationPages } from "./organisation";
import { policies } from "./policies";
import { differences } from "./site";

export const readingRedirects = new Map([
  ["founders-message", "/our-story"],
  ["membership", "/get-involved#register-interest"],
  ["contact", "/get-involved#contact"],
]);

export const readingPages = new Map<string, { title: string; description: string }>([
  ...Object.entries(organisationPages).map(([slug, page]) => [slug, {
    title: page.label,
    description: page.description,
  }] as const),
  ...Object.entries(policies).map(([slug, policy]) => [slug, {
    title: policy.title,
    description: policy.description,
  }] as const),
  ...differences.map(({ slug, name, description }) => [slug, {
    title: name,
    description: `Learn about ${name.toLowerCase()} and ${description}. Explore common signs, strengths and challenges.`,
  }] as const),
  ["policies", {
    title: "Our Policies",
    description: "Read Connecting DYS policies on safeguarding, privacy, complaints, equality, inclusion and accessibility.",
  }],
  ["paths-to-belonging", {
    title: "Paths to Belonging",
    description: "Play three gentle puzzles from Connecting DYS. Turn path pieces to link a home, garden and other welcoming places.",
  }],
  ["support", {
    title: "Information & Support",
    description: "Explore Connecting DYS information for young people and families, including plans for peer support, workshops and open forums.",
  }],
  ["accessibility", {
    title: "Accessibility Statement",
    description: "Learn how to personalise text, colour and motion on the Connecting DYS website and how to report an accessibility barrier.",
  }],
]);
