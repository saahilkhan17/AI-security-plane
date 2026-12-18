import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  // Root layout template renders this as "Sign in | AI Security Control Plane".
  title: "Sign in",
  description: "Sign in to the AI Security Control Plane.",
  // Private page: keep it out of search indexes even if a link leaks.
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 [@media(min-height:720px)]:items-start [@media(min-height:720px)]:pt-[18vh]">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
