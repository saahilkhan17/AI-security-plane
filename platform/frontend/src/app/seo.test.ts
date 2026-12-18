import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/site";

import robots from "./robots";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists only the public /product routes on the canonical origin", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toEqual([
      `${SITE_URL}/product`,
      `${SITE_URL}/product/how-it-works`,
      `${SITE_URL}/product/architecture`,
      `${SITE_URL}/product/security-model`,
    ]);
  });

  it("never lists private app or API routes", () => {
    const urls = sitemap().map((entry) => entry.url).join("\n");

    for (const privatePath of [
      "/dashboard",
      "/repositories",
      "/findings",
      "/settings",
      "/login",
      "/api/",
    ]) {
      expect(urls).not.toContain(privatePath);
    }
  });
});

describe("robots", () => {
  it("allows crawling but disallows the private app and API", () => {
    const result = robots();
    const rule = Array.isArray(result.rules) ? result.rules[0] : result.rules;

    expect(rule?.allow).toBe("/");
    expect(rule?.disallow).toContain("/api/");
    expect(rule?.disallow).toContain("/dashboard");
    expect(rule?.disallow).toContain("/login");
  });

  it("points crawlers at the sitemap on the canonical origin", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
