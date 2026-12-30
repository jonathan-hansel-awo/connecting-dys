import { aboutCopy } from "./about-copy";
import { ourStory } from "./our-story";

export const organisationPages = {
  about: {
    label: "About Us",
    description: "Meet Connecting DYS CIC, a Nottingham-based community interest company bringing young people with DYS conditions and their families together.",
  },
  "our-story": {
    label: ourStory.title,
    description: "Read why Connecting DYS CIC was founded and how it is building a community rooted in lived experience, connection and belonging.",
  },
  "why-we-exist": {
    label: aboutCopy.why.title,
    source: "why",
    description: "Learn why Connecting DYS exists and how community can help young people and families affected by DYS conditions feel understood and supported.",
  },
  "purpose-mission-vision": {
    label: "Our Purpose, Mission and Vision",
    description: "Explore the purpose, mission and vision behind Connecting DYS and the community it is building with young people and families.",
  },
  values: {
    label: aboutCopy["values-summary"].title,
    source: "values-summary",
    description: "Discover the BRIDGE values that guide how Connecting DYS listens, welcomes different experiences and builds its community.",
  },
  "what-we-do": {
    label: "What We Do",
    source: "work-intro",
    description: "See how Connecting DYS is creating opportunities for young people and families to connect, share experiences and explore interests.",
  },
  "our-approach": {
    label: "Our Approach",
    source: "approach-intro",
    description: "Learn how Connecting DYS builds its community with young people and families, using lived experience, inclusion and shared learning.",
  },
} as const;
export type OrganisationSlug = keyof typeof organisationPages;
