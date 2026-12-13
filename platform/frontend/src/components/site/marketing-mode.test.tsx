import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/product",
}));

import { GetStartedLink } from "./graph/commit-graph-hero";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function hrefs(): (string | null)[] {
  return screen.queryAllByRole("link").map((a) => a.getAttribute("href"));
}

describe("site CTAs in marketing-only mode (NEXT_PUBLIC_APP_ENABLED=false)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENABLED", "false");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("header offers no sign-in or get-started link", () => {
    render(<SiteHeader />);
    expect(hrefs()).not.toContain("/login");
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Get started" })).toBeNull();
    // Public navigation is untouched.
    expect(
      screen.getAllByRole("link", { name: "How it works" })[0],
    ).toHaveAttribute("href", "/product/how-it-works");
  });

  it("footer drops the Access column", () => {
    render(<SiteFooter />);
    expect(hrefs()).not.toContain("/login");
    expect(screen.queryByText("Access")).toBeNull();
  });

  it("primary CTA points at the walkthrough instead of /login", () => {
    render(<GetStartedLink />);
    const link = screen.getByRole("link", { name: "See how it works" });
    expect(link).toHaveAttribute("href", "/product/how-it-works");
  });
});

describe("site CTAs with the app enabled (default)", () => {
  it("primary CTA still routes to /login", () => {
    render(<GetStartedLink />);
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("footer keeps sign-in", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
