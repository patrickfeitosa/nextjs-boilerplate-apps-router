import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { sessionRefresher } from './session-refresh';

/** The API's error body: `{ statusCode, code, message, details? }` (NestJS boilerplate). */
type ApiErrorBody = {
  code?: string;
  details?: Record<string, unknown>;
  message?: string;
};

// A failed call. `code` is the API's typed error code (INVALID_CREDENTIALS, TOO_MANY_ATTEMPTS,
// ...), the thing the UI branches on; `message` is for logs, never shown to users.
export class ApiError extends Error {
  readonly code: string;
  readonly details?: Record<string, unknown>;
  readonly status?: number;

  constructor(message: string, status?: number, body?: ApiErrorBody) {
    super(body?.message ?? message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code ?? (status && status >= 500 ? 'INTERNAL_ERROR' : 'UNKNOWN');
    this.details = body?.details;
  }
}

/** The auth flows themselves never trigger a refresh. */
const AUTH_ROUTE = /\/auth\//;

type RetriableConfig = InternalAxiosRequestConfig & { _refreshed?: boolean };

/**
 * Normalises every failure into an ApiError. In the browser, a 401 first refreshes the session
 * once (`sessionRefresher`: single-flight, Web Lock across tabs) and replays the call.
 */
export const withApiErrors = (client: AxiosInstance, refresh?: () => Promise<boolean>) => {
  client.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) {
        return Promise.reject(error);
      }

      const { config, response } = error as AxiosError<ApiErrorBody>;
      const retriable = config as RetriableConfig | undefined;

      if (
        refresh &&
        retriable &&
        response?.status === 401 &&
        !retriable._refreshed &&
        !AUTH_ROUTE.test(retriable.url ?? '')
      ) {
        retriable._refreshed = true;

        if (await refresh()) {
          return client.request(retriable);
        }
      }

      return Promise.reject(new ApiError(error.message, response?.status, response?.data));
    },
  );

  return client;
};

export const apiClient = withApiErrors(
  axios.create({ baseURL: '/api', timeout: 10_000 }),
  typeof window === 'undefined' ? undefined : sessionRefresher.refresh,
);
