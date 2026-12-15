/**
 * Account-only areas. When the session ends on one of these, the person is sent to /login; on every other
 * page (home, service details, lists) they stay put and see the login modal instead.
 *
 * Single source for this list: `services/api.ts` (refresh failure), `useSessionSync` (sign-out in another
 * tab) and `RegistrationGuard` (a signed-out visitor opening one) all read it.
 */
const ACCOUNT_ONLY_PATH =
  /^\/(myAccount|spr|chat|schedule|cus\/bookings|services\/[^/]+\/book)(\/|$)/;

/** Pages under an account-only prefix that anyone may read. */
const PUBLIC_EXCEPTIONS = /^\/myAccount\/FAQ(\/|$)/;

export const isAccountOnlyPath = (pathname: string): boolean =>
  ACCOUNT_ONLY_PATH.test(pathname) && !PUBLIC_EXCEPTIONS.test(pathname);

/**
 * Pages for service providers and suppliers only. A signed-in customer who opens one is sent home; the API
 * refuses their data anyway, but the empty tools should not be shown to them.
 */
const BUSINESS_ONLY_PATH =
  /^\/(dashboard|spr|myAccount\/(advertise|myDocuments|mySchedule|myBusinessInfo|blog|storeInfo))(\/|$)/;

export const isBusinessOnlyPath = (pathname: string): boolean => BUSINESS_ONLY_PATH.test(pathname);

export const LOGIN_PATH = "/login";

/** Why the person was sent to /login, so the page can say so (the toast is lost on a full page load). */
export const LOGIN_REASON = { expired: "expired" } as const;
export type LoginReason = (typeof LOGIN_REASON)[keyof typeof LOGIN_REASON];

/**
 * A `next` path that is safe to send someone to after login: a path on this site only. Anything else
 * (another origin, `//host`, a backslash trick, an auth page) is dropped, so the parameter can never be used
 * to bounce people to another site.
 */
export const safeNextPath = (raw: string | null | undefined): string | null => {
  // Control characters are refused outright: browsers drop tab/newline from URLs, so "/\t/evil.com" would
  // turn into "//evil.com" (another site).
  if (!raw || !raw.startsWith("/") || /[\u0000-\u001F\u007F\\]/.test(raw)) return null;
  // Resolve it the way the browser will and require it to stay on this site.
  const base = "https://same-origin.invalid";
  let resolved: URL;
  try {
    resolved = new URL(raw, base);
  } catch {
    return null;
  }
  if (resolved.origin !== base) return null;
  const path = resolved.pathname + resolved.search + resolved.hash;
  if (/^\/(login|signUp|forgotPassword|resetPassword)(\/|$)/.test(resolved.pathname)) return null;
  return path;
};

/** `/login`, remembering where to come back to and why the person is there. */
export const loginHref = ({
  next,
  reason,
}: { next?: string; reason?: LoginReason } = {}): string => {
  const params = new URLSearchParams();
  const safeNext = safeNextPath(next);
  if (safeNext) params.set("next", safeNext);
  if (reason) params.set("reason", reason);
  const query = params.toString();
  return query ? `${LOGIN_PATH}?${query}` : LOGIN_PATH;
};
