"use client";

export type Mode = "pending" | "3d" | "static";

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

// The environment decides the mode once per page load; the server renders
// "pending" so markup never depends on window. Use with useSyncExternalStore.
let detectedMode: Mode | null = null;
export const subscribeNoop = () => () => {};
export const readMode = (): Mode => {
  detectedMode ??=
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches && supportsWebGL()
      ? "3d"
      : "static";
  return detectedMode;
};
export const readServerMode = (): Mode => "pending";
