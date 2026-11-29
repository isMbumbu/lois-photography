import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/photos";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or per-customer pages: nothing useful for search results
      disallow: ["/api/", "/account", "/checkout", "/payments", "/paypal", "/verify"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
