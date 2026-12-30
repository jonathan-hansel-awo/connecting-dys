import type { MetadataRoute } from "next";
import { isPreview, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: isPreview ? undefined : new URL("/sitemap.xml", siteUrl).href,
  };
}
