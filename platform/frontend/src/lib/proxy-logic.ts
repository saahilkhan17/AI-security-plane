const STATIC_FILE = /\.[a-z0-9]+$/i;

/** Public marketing pages live under this prefix and never require a session. Segment-boundary only. */
const PUBLIC_PREFIX = "/product";

/** Marketing home: every visit to / lands here, signed in or not. */
export const PUBLIC_HOME = "/product";

/** The app's home: where sign-in and the sidebar's Dashboard link go. */
export const APP_HOME = "/dashboard";

function isPublicPath(pathname: string): boolean {
  return pathname === PUBLIC_PREFIX || pathname.startsWith(`${PUBLIC_PREFIX}/`);
}

/** Query marker the API client adds when the backend answered 401 for the current session. */
export const EXPIRED_REASON_QUERY = "reason=expired";

function sessionRejected(search: string): boolean {
  return new URLSearchParams(search).get("reason") === "expired";
}

/**
 * Presence-only routing decision. Returns the path to redirect to, or null to continue.
 * This is NOT authorization: the backend validates the session on every API call (D-28).
 */
export function decideRedirect(
  pathname: string,
  hasSessionCookie: boolean,
  search = "",
  appEnabled = true,
): string | null {
  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/") || STATIC_FILE.test(pathname)) {
    return null;
  }
  if (isPublicPath(pathname)) {
    return null;
  }
  // Marketing-only build: there is no backend, so the app and its login form cannot work.
  if (!appEnabled) {
    return PUBLIC_HOME;
  }
  if (pathname === "/login") {
    // The backend already rejected this session: the cookie (if still present) is dead, so the
    // form must stay reachable instead of bouncing to / and back (FE-CR-01).
    if (sessionRejected(search)) return null;
    return hasSessionCookie ? APP_HOME : null;
  }
  // The root is always the public site; the app lives under APP_HOME. A stale
  // cookie can no longer turn a first visit into a login bounce.
  if (pathname === "/") {
    return PUBLIC_HOME;
  }
  return hasSessionCookie ? null : "/login";
}
