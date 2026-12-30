import { brandCopy } from "@/lib/brand-copy";
import supplied from "./supplied-copy.json";
import keys from "./policy-source-keys.json";

export type Policy = { title: string; intro: string; description: string; download?: string; sources: string[] };
export const policies: Record<string, Policy> = {
  safeguarding: { title: brandCopy(supplied["safeguarding-meta"].title), intro: "Connecting DYS is committed to safeguarding and promoting the welfare of:", description: "Read the Connecting DYS safeguarding policy and how the organisation handles concerns about children, young people and adults at risk.", download: "/documents/safeguarding-policy.pdf", sources: keys.safeguarding },
  complaints: { title: "Complaints Policy", intro: "We recognise that concerns or dissatisfaction may arise.", description: "Find out how to raise a concern or complaint with Connecting DYS and how the organisation handles complaints.", download: "/documents/complaints-policy.pdf", sources: keys.complaints },
  equality: { title: "Equality, Diversity & Inclusion (EDI) Policy", intro: "Connecting DYS is committed to promoting equality, valuing diversity, and creating inclusive environments across all areas of our work.", description: "Read how Connecting DYS promotes equality, values diversity and works to create inclusive spaces.", download: "/documents/equality-diversity-inclusion-policy.pdf", sources: keys.equality },
  privacy: { title: "Privacy Notice & Data Protection Policy", intro: "We do not sell personal information.", description: "Find out how Connecting DYS handles personal information, including interest form submissions, and how to contact the organisation about your data.", download: "/documents/data-protection-privacy-policy.pdf", sources: ["privacy-notice", ...keys["privacy-policy"]] },
  confidentiality: { title: "Confidentiality Statement", intro: "Safeguarding always takes priority over confidentiality.", description: "Read the Connecting DYS confidentiality statement, including when safeguarding may require information to be shared.", sources: ["confidentiality"] },
  cookies: { title: "Website Cookies Policy", intro: "This policy is reviewed annually or when website functionality changes.", description: "Read how the Connecting DYS website stores reading settings and remembers when you acknowledge the privacy notice.", sources: ["cookies-original"] },
  disclaimer: { title: "Website Disclaimer", intro: "Last updated: 26/02/2026", description: "Read the Connecting DYS website disclaimer and guidance on using the information and links on the site.", sources: ["disclaimer"] },
  "data-retention": { title: "Data Retention Schedule", intro: "Connecting DYS retains data only as long as necessary and in line with legal requirements.", description: "See the types of records Connecting DYS keeps and how long the organisation retains them.", sources: ["data-retention"] },
};
