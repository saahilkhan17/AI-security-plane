import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SmoothScroll } from "@/components/site/motion/smooth-scroll";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  SITE_AUTHOR,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_REPOSITORY_URL,
  SITE_URL,
} from "@/lib/site";

import "./site-tokens.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Secure your code. Automate the path to remediation.",
    template: "%s | AI Security Plane",
  },
  description:
    "Scan your GitHub repositories, let a model propose a fix for each finding, check it with deterministic guards, and open the pull request only when you approve it.",
  alternates: {
    canonical: "/product",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "AI Security Plane",
    description:
      "Findings, model-proposed fixes checked by deterministic guards, and pull requests opened only on your approval.",
    type: "website",
    locale: "en_US",
    url: "/product",
    siteName: SITE_NAME,
    images: [
      {
        url: "/og/product.png",
        width: 1200,
        height: 630,
        alt: "AI Security Plane — findings, validated fixes, and pull requests opened only on your approval",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Security Plane",
    description:
      "Findings, model-proposed fixes checked by deterministic guards, and pull requests opened only on your approval.",
    images: ["/og/product.png"],
  },
};

// Structured data for search engines: who publishes the site and what the
// product is. Kept factual — no ratings, prices, or review claims.
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/product#website`,
      name: "AI Security Plane",
      url: `${SITE_URL}/product`,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/product#author` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/product#application`,
      name: SITE_NAME,
      url: `${SITE_URL}/product`,
      description: SITE_DESCRIPTION,
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      author: { "@id": `${SITE_URL}/product#author` },
      sameAs: [SITE_REPOSITORY_URL],
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/product#author`,
      name: SITE_AUTHOR.name,
      url: SITE_AUTHOR.url,
    },
  ],
};

/**
 * Public marketing shell. Deliberately outside the (app) route group: no
 * sidebar, no session query, no API calls. The root layout still provides
 * fonts, theme, and providers.
 */
export default function ProductLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`aiscp-site flex min-h-svh flex-col bg-background text-foreground`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <SmoothScroll />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
