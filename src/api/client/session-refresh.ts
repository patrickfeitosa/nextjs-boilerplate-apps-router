// Access tokens last 10 minutes (the NestJS boilerplate's ADR-0010), so any call may come back
// 401. The API client (client.ts) then refreshes the session once, through this module, and
// replays the call. Tokens are httpOnly cookies: nothing here reads them.

const LOCK_NAME = 'auth-refresh';

/** `navigator.locks`, narrowed. Absent in jsdom and very old browsers. */
export interface LockManagerLike {
  request<T>(name: string, callback: () => Promise<T>): Promise<T>;
}

/**
 * `renewed`: new cookies. `rejected`: the API refused the refresh token (expired, revoked,
 * deactivated): the session is over. `unavailable`: no answer, or the API is down or busy: the
 * session may be fine, so nobody is logged out for it.
 */
export type RefreshOutcome = 'rejected' | 'renewed' | 'unavailable';

const RETRYABLE_STATUSES = new Set([408, 429]);

export const outcomeOf = (status: number): RefreshOutcome => {
  if (status >= 200 && status < 300) {
    return 'renewed';
  }

  return status >= 500 || RETRYABLE_STATUSES.has(status) ? 'unavailable' : 'rejected';
};

export interface SessionRefreshDeps {
  /** Sends `POST /api/auth/refresh` and answers its status (throws when there is no answer). */
  readonly send: () => Promise<number>;
  readonly locks?: LockManagerLike | undefined;
}

type Listener = () => void;

export const createSessionRefresher = (deps: SessionRefreshDeps) => {
  const listeners = new Set<Listener>();
  let inFlight: Promise<boolean> | null = null;

  const refreshOnce = async (): Promise<RefreshOutcome> => outcomeOf(await deps.send());

  /**
   * One refresh at a time: concurrent 401s in this tab share it, and the Web Lock makes other
   * tabs wait, so two tabs never present the same refresh token (which would look like reuse).
   */
  const refresh = (): Promise<boolean> => {
    inFlight ??= (deps.locks ? deps.locks.request(LOCK_NAME, refreshOnce) : refreshOnce())
      .catch((): RefreshOutcome => 'unavailable')
      .then((outcome) => {
        if (outcome === 'rejected') {
          for (const listener of listeners) {
            listener();
          }
        }

        return outcome === 'renewed';
      })
      .finally(() => {
        inFlight = null;
      });

    return inFlight;
  };

  return {
    /** Called when the API refused to renew the session (not when it just didn't answer). */
    onSessionExpired: (listener: Listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    refresh,
  };
};

const browserLocks = (): LockManagerLike | undefined =>
  typeof navigator === 'undefined'
    ? undefined
    : (navigator as Navigator & { locks?: LockManagerLike }).locks;

/** The browser's one refresher. */
export const sessionRefresher = createSessionRefresher({
  locks: browserLocks(),
  send: async () =>
    (
      await fetch(new URL('/api/auth/refresh', globalThis.location?.href ?? 'http://localhost'), {
        credentials: 'same-origin',
        method: 'POST',
      })
    ).status,
});
