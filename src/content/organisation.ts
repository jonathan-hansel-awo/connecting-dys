import supplied from "./supplied-copy.json";
import { aboutCopy, aboutIntro } from "./about-copy";
import documentCopy from "./document-copy.json";
import { brandCopy } from "@/lib/brand-copy";

export const organisationPages = {
  about: { label: "About Us", intro: aboutIntro },
  "our-story": { label: "Our Story", source: "story", intro: brandCopy(supplied.story.blocks[0].text) },
  "why-we-exist": { label: aboutCopy.why.title, source: "why", intro: aboutCopy.why.paragraphs[0] },
  "purpose-mission-vision": { label: "Our Purpose, Mission and Vision", intro: aboutCopy.purpose.paragraphs[0] },
  values: { label: aboutCopy["values-summary"].title, source: "values-summary", intro: aboutCopy["values-summary"].paragraphs[0] },
  "what-we-do": { label: "What We Do", source: "work-intro", intro: documentCopy["work-intro"].blocks[0].text },
  "our-approach": { label: "Our Approach", source: "approach-intro", intro: documentCopy["approach-intro"].blocks[0].text },
} as const;
export type OrganisationSlug = keyof typeof organisationPages;
