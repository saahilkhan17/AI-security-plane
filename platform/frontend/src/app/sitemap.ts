import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

// Only the public marketing routes belong in a sitemap. The authenticated
// app (`/dashboard`, `/repositories`, `/login`, ...) is private UI: it is
// disallowed in robots.txt and marked noindex instead of being listed here.
const PUBLIC_ROUTES = [
  { path: "/product", priority: 1, changeFrequency: "weekly" },
  { path: "/product/how-it-works", priority: 0.8, changeFrequency: "monthly" },
  { path: "/product/architecture", priority: 0.8, changeFrequency: "monthly" },
  { path: "/product/security-model", priority: 0.8, changeFrequency: "monthly" },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    ...(route.path === "/product"
      ? { images: [`${SITE_URL}/og/product.png`] }
      : {}),
  }));
}
