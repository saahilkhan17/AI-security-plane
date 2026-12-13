import { APP_HOME } from "./proxy-logic";

/**
 * Open-redirect guard: returns `raw` only when it is a same-origin relative path, else the
 * dashboard (APP_HOME). The root is the public site, so "/" also resolves to the dashboard.
 * The marketing home is never a post-login destination: a `next` pointing at
 * /product normalizes to the dashboard, so sign-in always enters the app.
 */
export function safeNextPath(raw: string | null): string {
  if (!raw || raw === "/") return APP_HOME;
  if (raw === "/product" || raw.startsWith("/product/")) return APP_HOME;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return APP_HOME;
  for (const ch of raw) {
    const code = ch.charCodeAt(0);
    if (ch === "\\" || code <= 0x1f || code === 0x7f) return APP_HOME;
  }
  try {
    if (new URL(raw, "http://x").origin !== "http://x") return APP_HOME;
  } catch {
    return APP_HOME;
  }
  return raw;
}
