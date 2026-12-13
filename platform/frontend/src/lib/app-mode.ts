/**
 * Whether this build serves the signed-in app, or only the public /product site.
 *
 * A marketing-only deploy (e.g. Vercel with no backend) sets NEXT_PUBLIC_APP_ENABLED=false at
 * build time. Then the proxy sends every app route to /product, the /api rewrite is off and the
 * site shows no sign-in links, so visitors never reach a login form that cannot work.
 * Only the exact value "false" disables the app; unset keeps the full app (local dev default).
 *
 * The literal `process.env.NEXT_PUBLIC_APP_ENABLED` access is required: Next inlines it at build.
 */
export function isAppEnabled(): boolean {
  return process.env.NEXT_PUBLIC_APP_ENABLED !== "false";
}
