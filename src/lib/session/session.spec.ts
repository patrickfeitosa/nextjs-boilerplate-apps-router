import { describe, expect, it } from 'vitest';
import { decideNavigation, isTokenFresh, safeNextPath, tokenExpiry } from './session';

const NOW = Date.UTC(2026, 5, 15, 10, 0, 0);
const jwt = (exp: number) =>
  `header.${btoa(JSON.stringify({ exp })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.sig`;
const fresh = jwt(NOW / 1000 + 600);
const expired = jwt(NOW / 1000 - 1);

const decide = (overrides: Partial<Parameters<typeof decideNavigation>[0]> = {}) =>
  decideNavigation({
    accessToken: undefined,
    hasSessionHint: false,
    nowMs: NOW,
    pathname: '/',
    search: '',
    ...overrides,
  });

describe('tokens', () => {
  it('reads the expiry of a JWT without verifying it', () => {
    expect(tokenExpiry(fresh)).toBe(NOW / 1000 + 600);
    expect(tokenExpiry('not-a-jwt')).toBeNull();
    expect(tokenExpiry('a.@@@.c')).toBeNull();
    expect(tokenExpiry(`a.${btoa('{"sub":"x"}')}.c`)).toBeNull();
    expect(tokenExpiry(undefined)).toBeNull();
  });

  it('treats a token within 30 seconds of expiry as stale', () => {
    expect(isTokenFresh(fresh, NOW)).toBe(true);
    expect(isTokenFresh(jwt(NOW / 1000 + 20), NOW)).toBe(false);
    expect(isTokenFresh(expired, NOW)).toBe(false);
  });
});

describe('safeNextPath', () => {
  it('keeps same-site paths and drops anything else', () => {
    expect(safeNextPath('/tasks/new?x=1')).toBe('/tasks/new?x=1');
    for (const unsafe of [
      '//evil.example',
      '/\\evil',
      'https://evil.example',
      'tasks',
      null,
      undefined,
    ]) {
      expect(safeNextPath(unsafe)).toBe('/');
    }
  });
});

describe('decideNavigation', () => {
  it('refreshes through the API when the token expired but a session exists', () => {
    expect(
      decide({
        accessToken: expired,
        hasSessionHint: true,
        pathname: '/account',
        search: '?a=1',
      }),
    ).toEqual({
      location: '/api/auth/refresh?next=%2Faccount%3Fa%3D1',
      type: 'redirect',
    });
    expect(decide({ hasSessionHint: true })).toMatchObject({ type: 'redirect' });
  });

  it('sends anonymous visitors of protected pages to the login page and back', () => {
    for (const pathname of ['/account', '/account/sessions']) {
      expect(decide({ pathname })).toEqual({
        location: `/login?next=${encodeURIComponent(pathname)}`,
        type: 'redirect',
      });
    }
  });

  it('sends logged-in users away from guest-only pages', () => {
    for (const pathname of ['/login', '/login/code', '/register', '/forgot-password']) {
      expect(decide({ accessToken: fresh, pathname })).toEqual({ location: '/', type: 'redirect' });
    }
  });

  it('lets everything else through', () => {
    expect(decide({ pathname: '/' })).toEqual({ type: 'continue' });
    expect(decide({ pathname: '/reset-password', search: '?token=x' })).toEqual({
      type: 'continue',
    });
    expect(decide({ accessToken: fresh, pathname: '/account' })).toEqual({ type: 'continue' });
  });
});
