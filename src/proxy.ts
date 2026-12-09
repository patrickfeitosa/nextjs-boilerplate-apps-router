import { type NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIES, decideNavigation, SESSION_HINT_COOKIE } from '@Libs/session';

/**
 * Runs before every page navigation (not /api, not assets). Keeps Server Components from ever
 * rendering with an expired access token: when it has expired but a session exists, the browser
 * is sent through the API's refresh (the refresh cookie only travels to /api/auth) and comes
 * back with fresh cookies. It also guards the pages that need a login (`PROTECTED` in
 * lib/session).
 */
export function proxy(request: NextRequest) {
  const { cookies, nextUrl } = request;
  const accessToken = ACCESS_COOKIES.map((name) => cookies.get(name)?.value).find(Boolean);
  const decision = decideNavigation({
    accessToken,
    hasSessionHint: cookies.has(SESSION_HINT_COOKIE),
    nowMs: Date.now(),
    pathname: nextUrl.pathname,
    search: nextUrl.search,
  });

  return decision.type === 'redirect'
    ? NextResponse.redirect(new URL(decision.location, request.url))
    : NextResponse.next();
}

export const config = {
  // Pages only: the API proxy, Next's assets and files with an extension (favicon, images,
  // fonts) never need a session decision.
  matcher: ['/((?!api/|_next/|.*\\.[a-zA-Z0-9]+$).*)'],
};
