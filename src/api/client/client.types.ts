import type { Result } from '@Libs/result';

/**
 * Every failure of an API call, as plain data. `code` is the API's typed error code
 * (INVALID_CREDENTIALS, TOO_MANY_ATTEMPTS, ...), the thing the UI branches on; `message` is for
 * logs, never shown to users. Hooks throw it at the TanStack Query edge, so it is also the
 * `error` of every query and mutation (see `Register` below).
 */
export type ApiError = Readonly<{
  code: string;
  details?: Readonly<Record<string, unknown>>;
  kind: 'ApiError';
  message: string;
  status?: number;
}>;

/** Anything that can validate a response body, e.g. a Zod schema. */
export type ResponseSchema<T> = Readonly<{
  safeParse: (
    data: unknown,
  ) =>
    | { readonly data: T; readonly success: true }
    | { readonly error: { readonly message: string }; readonly success: false };
}>;

/** Calls the API; never rejects: every failure is an `Err` with an `ApiError`. */
export type ApiClient = Readonly<{
  get: <T>(path: string, schema: ResponseSchema<T>) => Promise<Result<T, ApiError>>;
  post: <T>(path: string, body: unknown, schema: ResponseSchema<T>) => Promise<Result<T, ApiError>>;
  /** A POST whose answer has no body worth reading (202, 204). */
  send: (path: string, body?: unknown) => Promise<Result<void, ApiError>>;
}>;

export type ApiClientOptions = Readonly<{
  /** `/api` in the browser (proxied by Next); `BACKEND_URL` on the server. */
  baseURL: string;
  headers?: Readonly<Record<string, string>>;
  /**
   * Renews the session after a 401 (browser only). The call is replayed once when it resolves
   * to `true`; the auth routes themselves never trigger it.
   */
  refresh?: () => Promise<boolean>;
  timeout?: number;
}>;

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
  }
}
