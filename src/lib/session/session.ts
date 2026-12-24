// Framework-free session rules shared by the proxy (proxy.ts), Server Components and the browser
// client. Tokens live in httpOnly cookies set by the API: this code only reads them to
// decide where a navigation goes, never to trust them; the API verifies every request.

/** The access cookie: `__Host-access` over https, `access` on plain-http local runs. */
export const ACCESS_COOKIES = ['__Host-access', 'access'] as const;
/** Set by the API next to the refresh cookie: a refresh is worth trying. Not a secret. */
export const SESSION_HINT_COOKIE = 'has_session';

/** Refresh a little before expiry, so a request never leaves with a token about to die. */
const EXPIRY_SKEW_SECONDS = 30;

/** Pages that need a login; anonymous visitors go to the login page and come back. */
// Add every page that needs a login here (the API still checks every request).
const PROTECTED: readonly RegExp[] = [/^\/account(\/|$)/];
/** Pages for guests only; a logged-in user is sent home. */
const GUEST_ONLY: readonly RegExp[] = [
  /^\/login(\/|$)/,
  /^\/register(\/|$)/,
  /^\/forgot-password\/?$/,
];

/** The `exp` claim (seconds) of a JWT, without verifying it; `null` when it can't be read. */
export const tokenExpiry = (token: string | undefined): number | null => {
  const payload = token?.split('.')[1];

  if (!payload) {
    return null;
  }

  try {
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

    return typeof json.exp === 'number' ? json.exp : null;
  } catch {
    return null;
  }
};

export const isTokenFresh = (token: string | undefined, nowMs: number): boolean => {
  const exp = tokenExpiry(token);

  return exp !== null && exp * 1000 - EXPIRY_SKEW_SECONDS * 1000 > nowMs;
};

/**
 * Where to go after login or a redirect-based refresh: only same-site paths (`/tasks`), never
 * another origin (`//evil.example`), so `?next=` can't be used as an open redirect.
 */
export const safeNextPath = (next: string | null | undefined): string =>
  typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/';

export type NavigationRequest = Readonly<{
  accessToken: string | undefined;
  hasSessionHint: boolean;
  nowMs: number;
  pathname: string;
  /** Including the leading `?`, or empty. */
  search: string;
}>;

export type NavigationDecision =
  | { readonly type: 'continue' }
  | { readonly location: string; readonly type: 'redirect' };

/**
 * What the proxy does with a page navigation:
 * - an expired (or missing) access token with a session hint → refresh through the API, which
 *   redirects back here with fresh cookies (or to the login page);
 * - a protected page without a session → the login page, then back;
 * - a guest-only page with a session → home;
 * - anything else → continue.
 */
export const decideNavigation = (request: NavigationRequest): NavigationDecision => {
  const { accessToken, hasSessionHint, nowMs, pathname, search } = request;
  const here = `${pathname}${search}`;
  const loggedIn = isTokenFresh(accessToken, nowMs);

  if (!loggedIn && hasSessionHint) {
    return { location: `/api/auth/refresh?next=${encodeURIComponent(here)}`, type: 'redirect' };
  }

  if (!loggedIn && PROTECTED.some((pattern) => pattern.test(pathname))) {
    return { location: `/login?next=${encodeURIComponent(here)}`, type: 'redirect' };
  }

  if (loggedIn && GUEST_ONLY.some((pattern) => pattern.test(pathname))) {
    return { location: '/', type: 'redirect' };
  }

  return { type: 'continue' };
};
