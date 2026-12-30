import type { MetadataRoute } from "next";
import { readingPages } from "@/content/reading-pages";
import { isPreview, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreview) return [];

  const paths = ["/", "/get-involved", ...Array.from(readingPages.keys(), slug => `/${slug}`)];
  return paths.map(path => ({ url: new URL(path, siteUrl).href }));
}
