import type { Metadata } from "next";
import { brand } from "@/content/site";

export const siteUrl = new URL(
  new URL(process.env.SITE_URL?.trim() || "https://connecting-dys.vercel.app").origin,
);
export const isPreview = process.env.VERCEL_ENV === "preview";

export const homeTitle = `${brand.name} | ${brand.tagline}`;
export const homeDescription =
  "Connecting DYS is a Nottingham-based community for young people aged 13–24 with dyspraxia, dyscalculia, dysgraphia or dyslexia, and their families.";

const socialImage = {
  url: new URL("/images/community-conversation.webp", siteUrl).href,
  alt: "Illustration of four young people listening and talking around a table.",
  width: 1536,
  height: 1024,
};

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  { index = true }: { index?: boolean } = {},
): Metadata {
  const url = new URL(path, siteUrl).href;
  const socialTitle = path === "/" ? title : `${title} | ${brand.name}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: isPreview || !index ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: brand.name,
      url,
      title: socialTitle,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
