import supplied from "./supplied-copy.json";
import revised from "./revised-copy.json";
import { brandCopy } from "@/lib/brand-copy";

export const organisationPages = {
  about: { label: "About Us", source: "about-connecting-dys", intro: revised["about-connecting-dys"].blocks[0].text },
  "our-story": { label: "Our Story", source: "story", intro: brandCopy(supplied.story.blocks[0].text) },
  "founders-message": { label: "Founder’s Message", source: "founder", intro: brandCopy(supplied.founder.blocks[0].text) },
  "what-we-do": { label: "What We Do", source: "work-intro", intro: revised["work-intro"].blocks[0].text },
  "our-approach": { label: "Our Approach", source: "approach-intro", intro: revised["approach-intro"].blocks[0].text },
  values: { label: "Our BRIDGE Values", source: "values-summary", intro: revised["values-summary"].blocks[0].text },
  "our-community": { label: "Our Community", source: "community-intro", intro: revised["community-intro"].blocks[1].text },
  "families-and-carers": { label: "Families and Carers", source: "families-and-carers", intro: revised["families-and-carers"].blocks[0].text },
} as const;

export type OrganisationSlug = keyof typeof organisationPages;
