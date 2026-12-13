import { afterEach, describe, expect, it, vi } from "vitest";

import { isAppEnabled } from "./app-mode";

describe("isAppEnabled", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to enabled when the flag is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENABLED", undefined);
    expect(isAppEnabled()).toBe(true);
  });

  it("is disabled only by the exact value 'false'", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_ENABLED", "false");
    expect(isAppEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_APP_ENABLED", "true");
    expect(isAppEnabled()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_APP_ENABLED", "");
    expect(isAppEnabled()).toBe(true);
  });
});
