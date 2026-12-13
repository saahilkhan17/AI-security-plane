import { describe, expect, it } from "vitest";

import { decideRedirect } from "./proxy-logic";

describe("decideRedirect", () => {
  it("sends unauthenticated visitors to /login", () => {
    expect(decideRedirect("/settings", false)).toBe("/login");
    expect(decideRedirect("/findings", false)).toBe("/login");
  });

  it("always sends the root to the public site, even with a session cookie", () => {
    expect(decideRedirect("/", false)).toBe("/product");
    expect(decideRedirect("/", true)).toBe("/product");
  });

  it("lets visitors with a session cookie through", () => {
    expect(decideRedirect("/dashboard", true)).toBeNull();
    expect(decideRedirect("/dashboard", false)).toBe("/login");
    expect(decideRedirect("/settings", true)).toBeNull();
  });

  it("keeps authenticated visitors off /login", () => {
    expect(decideRedirect("/login", true)).toBe("/dashboard");
    expect(decideRedirect("/login", false)).toBeNull();
  });

  it("keeps /login reachable once the backend has rejected the session (FE-CR-01)", () => {
    // handleUnauthorized sends a dead session to /login?reason=expired; bouncing that back to /
    // with a stale cookie would loop forever.
    expect(decideRedirect("/login", true, "?reason=expired")).toBeNull();
    expect(decideRedirect("/login", true, "?reason=expired&next=%2Fsettings")).toBeNull();
    expect(decideRedirect("/login", true, "?next=%2Fsettings&reason=expired")).toBeNull();
  });

  it("still keeps a plain /login visit with a cookie off the form", () => {
    expect(decideRedirect("/login", true, "")).toBe("/dashboard");
    expect(decideRedirect("/login", true, "?next=%2Fsettings")).toBe("/dashboard");
    expect(decideRedirect("/login", true, "?reason=other")).toBe("/dashboard");
  });

  it("lets unauthenticated visitors reach the public /product pages", () => {
    expect(decideRedirect("/product", false)).toBeNull();
    expect(decideRedirect("/product/how-it-works", false)).toBeNull();
    expect(decideRedirect("/product/security-model", false)).toBeNull();
    // Logged-in visitors can view them too; the /login bounce below is unchanged.
    expect(decideRedirect("/product", true)).toBeNull();
    expect(decideRedirect("/login", true)).toBe("/dashboard");
  });

  it("does not widen the public allowlist beyond the /product prefix", () => {
    expect(decideRedirect("/productx", false)).toBe("/login");
    expect(decideRedirect("/products", false)).toBe("/login");
    expect(decideRedirect("/settings", false)).toBe("/login");
  });

  it("never redirects API, Next internals or static files", () => {
    expect(decideRedirect("/api/v1/health/live", false)).toBeNull();
    expect(decideRedirect("/_next/static/x.js", false)).toBeNull();
    expect(decideRedirect("/favicon.ico", false)).toBeNull();
  });

  describe("marketing-only mode (app disabled)", () => {
    it("sends the root, /login and every app route to the public site, cookie or not", () => {
      for (const path of ["/", "/login", "/dashboard", "/settings", "/findings/abc"]) {
        expect(decideRedirect(path, false, "", false)).toBe("/product");
        expect(decideRedirect(path, true, "", false)).toBe("/product");
      }
      expect(decideRedirect("/login", true, "?reason=expired", false)).toBe("/product");
    });

    it("lets the public pages and static assets through", () => {
      expect(decideRedirect("/product", false, "", false)).toBeNull();
      expect(decideRedirect("/product/how-it-works", true, "", false)).toBeNull();
      expect(decideRedirect("/_next/static/x.js", false, "", false)).toBeNull();
      expect(decideRedirect("/favicon.ico", false, "", false)).toBeNull();
    });
  });
});
