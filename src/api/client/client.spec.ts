import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { server } from '@Test/msw/server';
import { createApiClient, isApiError, settle, toApiError } from './client';

const anything = z.unknown();

const client = (refresh?: () => Promise<boolean>) =>
  createApiClient({ baseURL: 'http://localhost/api', refresh });

describe('createApiClient', () => {
  it('returns the API error as data with its code and details, without rejecting', async () => {
    server.use(
      http.post('*/api/auth/login/verify', () =>
        HttpResponse.json(
          { code: 'INVALID_OR_EXPIRED_TOKEN', details: { attemptsLeft: 2 }, message: 'Wrong code' },
          { status: 400 },
        ),
      ),
    );

    await expect(client().post('/auth/login/verify', {}, anything)).resolves.toEqual({
      error: {
        code: 'INVALID_OR_EXPIRED_TOKEN',
        details: { attemptsLeft: 2 },
        kind: 'ApiError',
        message: 'Wrong code',
        status: 400,
      },
      ok: false,
    });
  });

  it('returns the validated body', async () => {
    server.use(http.get('*/api/me', () => HttpResponse.json({ ok: true })));

    await expect(client().get('/me', z.object({ ok: z.boolean() }))).resolves.toEqual({
      ok: true,
      value: { ok: true },
    });
  });

  it('turns a body that does not match its schema into INVALID_RESPONSE', async () => {
    server.use(http.get('*/api/me', () => HttpResponse.json({ ok: 'yes' })));

    const result = await client().get('/me', z.object({ ok: z.boolean() }));

    expect(!result.ok && result.error.code).toBe('INVALID_RESPONSE');
  });

  it('refreshes once on a 401 and replays the call', async () => {
    const answer = vi
      .fn()
      .mockReturnValueOnce(HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 }))
      .mockReturnValue(HttpResponse.json({ ok: true }));
    server.use(http.get('*/api/me', () => answer()));
    const refresh = vi.fn(async () => true);

    await expect(client(refresh).get('/me', anything)).resolves.toEqual({
      ok: true,
      value: { ok: true },
    });
    expect(refresh).toHaveBeenCalledOnce();
    expect(answer).toHaveBeenCalledTimes(2);
  });

  it('gives up after one refresh, and never refreshes for the auth routes', async () => {
    server.use(
      http.get('*/api/me', () => HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 })),
      http.post('*/api/auth/login', () =>
        HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 }),
      ),
    );
    const refresh = vi.fn(async () => true);
    const api = client(refresh);

    const me = await api.get('/me', anything);
    expect(!me.ok && me.error).toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });
    expect(refresh).toHaveBeenCalledOnce();

    const login = await api.post('/auth/login', {}, anything);
    expect(!login.ok && login.error.code).toBe('INVALID_CREDENTIALS');
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('answers the 401 when the session cannot be renewed', async () => {
    server.use(
      http.get('*/api/me', () => HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 })),
    );

    const result = await client(async () => false).get('/me', anything);

    expect(!result.ok && result.error.status).toBe(401);
  });

  it('sends a body-less POST and returns Ok with nothing', async () => {
    server.use(http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })));

    await expect(client().send('/auth/logout')).resolves.toEqual({ ok: true, value: undefined });
  });

  it('defaults the code from the status when the body has none', async () => {
    server.use(http.get('*/api/me', () => new HttpResponse(null, { status: 502 })));

    const result = await client().get('/me', anything);

    expect(!result.ok && result.error.code).toBe('INTERNAL_ERROR');
  });
});

describe('toApiError, isApiError and settle', () => {
  it('keeps an ApiError and wraps anything else', () => {
    const error = { code: 'X', kind: 'ApiError', message: 'x' } as const;

    expect(toApiError(error)).toBe(error);
    expect(toApiError(new Error('boom'))).toEqual({
      code: 'UNKNOWN',
      kind: 'ApiError',
      message: 'boom',
    });
    expect(isApiError(error)).toBe(true);
    expect(isApiError(new Error('x'))).toBe(false);
  });

  it('turns a rejected mutation into an Err instead of throwing', async () => {
    const rejected = Promise.reject({ code: 'WEAK_PASSWORD', kind: 'ApiError', message: 'weak' });

    await expect(settle(rejected)).resolves.toEqual({
      error: { code: 'WEAK_PASSWORD', kind: 'ApiError', message: 'weak' },
      ok: false,
    });
  });
});
