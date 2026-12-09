import { describe, expect, it, vi } from 'vitest';
import { createSessionRefresher, outcomeOf } from './session-refresh';

describe('outcomeOf', () => {
  it('reads the refresh answer', () => {
    expect(outcomeOf(200)).toBe('renewed');
    expect(outcomeOf(401)).toBe('rejected');
    expect(outcomeOf(403)).toBe('rejected');
    expect(outcomeOf(503)).toBe('unavailable');
    expect(outcomeOf(429)).toBe('unavailable');
  });
});

describe('createSessionRefresher', () => {
  it('shares one refresh between concurrent callers', async () => {
    const send = vi.fn(async () => 200);
    const refresher = createSessionRefresher({ send });

    await expect(Promise.all([refresher.refresh(), refresher.refresh()])).resolves.toEqual([
      true,
      true,
    ]);
    expect(send).toHaveBeenCalledOnce();
  });

  it('tells listeners only when the API refused the refresh', async () => {
    const statuses = [503, 401];
    const refresher = createSessionRefresher({ send: async () => statuses.shift() ?? 500 });
    const expired = vi.fn();
    refresher.onSessionExpired(expired);

    expect(await refresher.refresh()).toBe(false);
    expect(expired).not.toHaveBeenCalled();

    expect(await refresher.refresh()).toBe(false);
    expect(expired).toHaveBeenCalledOnce();
  });

  it('keeps the session when there is no answer at all (offline)', async () => {
    const refresher = createSessionRefresher({
      send: () => Promise.reject(new TypeError('Failed to fetch')),
    });
    const expired = vi.fn();
    refresher.onSessionExpired(expired);

    expect(await refresher.refresh()).toBe(false);
    expect(expired).not.toHaveBeenCalled();
  });

  it('runs under the cross-tab lock when the browser has one', async () => {
    const request = vi.fn();
    const locks = {
      request: <T>(name: string, callback: () => Promise<T>) => {
        request(name);

        return callback();
      },
    };
    const refresher = createSessionRefresher({ locks, send: async () => 200 });

    await refresher.refresh();

    expect(request).toHaveBeenCalledWith('auth-refresh');
  });
});
