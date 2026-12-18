/**
 * Single source of truth for SEO/site identity.
 *
 * `SITE_URL` must be the production origin in a deployed build: set
 * `NEXT_PUBLIC_SITE_URL` (see `.env.example`). On Vercel the production
 * domain is used automatically; locally it falls back to the dev origin so
 * `next build` never warns about a missing `metadataBase`.
 */
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE_URL: string = configuredSiteUrl.replace(/\/+$/, "");

export const SITE_NAME = "AI Security Control Plane";

export const SITE_DESCRIPTION =
  "AI-assisted application security: connect GitHub repositories, scan for vulnerabilities and leaked secrets, review evidence-backed findings, and open validated remediation pull requests — only on your approval.";

export const SITE_AUTHOR = {
  name: "Saahil Khan Mehar",
  url: "https://github.com/saahilkhan17",
} as const;

export const SITE_REPOSITORY_URL =
  "https://github.com/saahilkhan17/AI-security-plane";

export const SITE_KEYWORDS: string[] = [
  "AI security scanner",
  "application security",
  "GitHub repository scanning",
  "vulnerability scanning",
  "secret scanning",
  "AI code remediation",
  "automated pull requests",
  "security control plane",
  "AppSec automation",
];
