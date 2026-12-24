// Access tokens last 10 minutes (the NestJS boilerplate's ADR-0010), so any call may come back
// 401. The API client (client.ts) then refreshes the session once, through a refresher built
// here, and replays the call. Tokens are httpOnly cookies: nothing here reads them.

import { createCell } from '@Libs/cell';

const LOCK_NAME = 'auth-refresh';

/** `navigator.locks`, narrowed. Absent in jsdom and very old browsers. */
export type LockManagerLike = Readonly<{
  request: <T>(name: string, callback: () => Promise<T>) => Promise<T>;
}>;

/**
 * `renewed`: new cookies. `rejected`: the API refused the refresh token (expired, revoked,
 * deactivated): the session is over. `unavailable`: no answer, or the API is down or busy: the
 * session may be fine, so nobody is logged out for it.
 */
export type RefreshOutcome = 'rejected' | 'renewed' | 'unavailable';

const RETRYABLE_STATUSES: ReadonlySet<number> = new Set([408, 429]);

export const outcomeOf = (status: number): RefreshOutcome => {
  if (status >= 200 && status < 300) {
    return 'renewed';
  }

  return status >= 500 || RETRYABLE_STATUSES.has(status) ? 'unavailable' : 'rejected';
};

export type SessionRefreshDeps = Readonly<{
  /** Sends `POST /api/auth/refresh` and answers its status (throws when there is no answer). */
  send: () => Promise<number>;
  locks?: LockManagerLike | undefined;
}>;

export type SessionRefresher = Readonly<{
  /** Called when the API refused to renew the session (not when it just didn't answer). */
  onSessionExpired: (listener: () => void) => () => void;
  /** Resolves to whether the session was renewed. Never rejects. */
  refresh: () => Promise<boolean>;
}>;

export const createSessionRefresher = (deps: SessionRefreshDeps): SessionRefresher => {
  // Both pieces of state live in cells: the refresh in flight, and how many times it expired.
  const inFlight = createCell<Promise<boolean> | null>(null);
  const expiries = createCell(0);

  const refreshOnce = async (): Promise<RefreshOutcome> => outcomeOf(await deps.send());

  /**
   * One refresh at a time: concurrent 401s in this tab share it, and the Web Lock makes other
   * tabs wait, so two tabs never present the same refresh token (which would look like reuse).
   */
  const refresh = (): Promise<boolean> => {
    const running = inFlight.get();

    if (running) {
      return running;
    }

    const started = (deps.locks ? deps.locks.request(LOCK_NAME, refreshOnce) : refreshOnce())
      .catch((): RefreshOutcome => 'unavailable')
      .then((outcome) => {
        if (outcome === 'rejected') {
          expiries.update((count) => count + 1);
        }

        return outcome === 'renewed';
      })
      .finally(() => inFlight.update(() => null));

    inFlight.update(() => started);

    return started;
  };

  return { onSessionExpired: (listener) => expiries.subscribe(listener), refresh };
};

const browserLocks = (): LockManagerLike | undefined =>
  typeof navigator === 'undefined'
    ? undefined
    : (navigator as Navigator & { locks?: LockManagerLike }).locks;

/** The browser's refresher: `POST /api/auth/refresh`, under the cross-tab lock when there is one. */
export const createBrowserSessionRefresher = (): SessionRefresher =>
  createSessionRefresher({
    locks: browserLocks(),
    send: async () =>
      (
        await fetch(new URL('/api/auth/refresh', globalThis.location?.href ?? 'http://localhost'), {
          credentials: 'same-origin',
          method: 'POST',
        })
      ).status,
  });
