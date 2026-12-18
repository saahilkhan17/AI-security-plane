import type { Metadata } from "next";
import type { ReactNode } from "react";

import AppLayout from "./app-shell";

// Server wrapper: the shell itself must stay a client component, but route
// metadata can only be exported from a server component. Every (app) route
// is authenticated, private UI and must never be indexed.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AppSegmentLayout({ children }: { children: ReactNode }) {
  return <AppLayout>{children}</AppLayout>;
}
