import axios from 'axios';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@Test/msw/server';
import { ApiError, withApiErrors } from './client';

const client = (refresh?: () => Promise<boolean>) =>
  withApiErrors(axios.create({ baseURL: 'http://localhost/api' }), refresh);

describe('withApiErrors', () => {
  it('turns an error answer into an ApiError with the code and details', async () => {
    server.use(
      http.post('*/api/auth/login/verify', () =>
        HttpResponse.json(
          { code: 'INVALID_OR_EXPIRED_TOKEN', details: { attemptsLeft: 2 }, message: 'Wrong code' },
          { status: 400 },
        ),
      ),
    );

    const failure = await client()
      .post('/auth/login/verify', {})
      .catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({
      code: 'INVALID_OR_EXPIRED_TOKEN',
      details: { attemptsLeft: 2 },
      status: 400,
    });
  });

  it('refreshes once on a 401 and replays the call', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/me', () => {
        calls += 1;

        return calls === 1
          ? HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 })
          : HttpResponse.json({ ok: true });
      }),
    );
    const refresh = vi.fn(async () => true);

    await expect(client(refresh).get('/me')).resolves.toMatchObject({ data: { ok: true } });
    expect(refresh).toHaveBeenCalledOnce();
    expect(calls).toBe(2);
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

    await expect(api.get('/me')).rejects.toMatchObject({ code: 'UNAUTHENTICATED', status: 401 });
    expect(refresh).toHaveBeenCalledOnce();

    await expect(api.post('/auth/login', {})).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('answers the 401 when the session cannot be renewed', async () => {
    server.use(
      http.get('*/api/me', () => HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 })),
    );

    await expect(client(async () => false).get('/me')).rejects.toMatchObject({ status: 401 });
  });
});
