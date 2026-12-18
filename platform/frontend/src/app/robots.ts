import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private authenticated app and API: crawlable surface stays limited
      // to the public /product pages listed in sitemap.ts.
      disallow: [
        "/api/",
        "/dashboard",
        "/repositories",
        "/findings",
        "/analytics",
        "/pipelines",
        "/settings",
        "/login",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
