export const brand = {
  name: "Connecting DYS",
  tagline: "A home for every DYS mind.",
  logo: "/images/dys-embrace-transparent.png",
  symbol: "/images/dys-embrace-transparent.png",
  email: "info@connectingdys.org.uk",
};
export const differences = [
  {
    slug: "dyspraxia",
    name: "Dyspraxia",
    artIndex: 1,
    theme: "coral",
    cue: "Movement & coordination",
    description:
      "differences in coordination, planning, and everyday tasks",
  },
  {
    slug: "dyscalculia",
    name: "Dyscalculia",
    artIndex: 2,
    theme: "amber",
    cue: "Numbers & quantities",
    description:
      "differences in understanding numbers and patterns",
  },
  {
    slug: "dysgraphia",
    name: "Dysgraphia",
    artIndex: 3,
    theme: "blue",
    cue: "Writing & expression",
    description:
      "differences in handwriting and written expression",
  },
  {
    slug: "dyslexia",
    name: "Dyslexia",
    artIndex: 0,
    theme: "teal",
    cue: "Words & language",
    description:
      "differences in reading, writing, and processing language",
  },
] as const;
export const connectionChapters = [
  {
    number: "01",
    title: "Community first.",
    text: "We do not impose ready-made solutions.",
  },
  {
    number: "02",
    title: "Co-designed.",
    text: "We listen, collaborate, and build together.",
  },
  {
    number: "03",
    title: "Grounded in lived experience.",
    text: "We are building slowly, safely, and sustainably, with you at the centre.",
  },
];
export const originalSite = "https://dys-connect-hub.base44.app";

export const aboutLinks = [
  { href: "/our-story", label: "Our Story" },
  { href: "/why-we-exist", label: "Why We Exist" },
  { href: "/purpose-mission-vision", label: "Our Purpose, Mission and Vision" },
  { href: "/values", label: "Our BRIDGE Values" },
  { href: "/policies", label: "Our Policies" },
] as const;

export const involvementLinks = [
  { href: "/get-involved", label: "Get Involved" },
  { href: "/get-involved/volunteer", label: "Volunteer with Us" },
  { href: "/get-involved/community-activities", label: "Our Community Activities" },
] as const;
