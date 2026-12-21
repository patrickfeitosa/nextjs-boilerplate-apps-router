import axios, { type AxiosRequestConfig } from 'axios';
import { z } from 'zod';
import { err, flatMap, fromPromise, fromSafeParse, map, ok, type Result } from '@Libs/result';
import type { ApiClient, ApiClientOptions, ApiError, ResponseSchema } from './client.types';

/** The API's error body: `{ statusCode, code, message, details? }` (NestJS boilerplate). */
const errorBodySchema = z.object({
  code: z.string().optional(),
  details: z.record(z.string(), z.unknown()).optional(),
  message: z.string().optional(),
});

/** The auth flows themselves never trigger a refresh. */
const AUTH_ROUTE = /\/auth\//;

export const isApiError = (value: unknown): value is ApiError =>
  typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === 'ApiError';

/** Normalises whatever a call failed with into one shape. */
export const toApiError = (cause: unknown): ApiError => {
  if (isApiError(cause)) {
    return cause;
  }

  if (!axios.isAxiosError(cause)) {
    return {
      code: 'UNKNOWN',
      kind: 'ApiError',
      message: cause instanceof Error ? cause.message : String(cause),
    };
  }

  const status = cause.response?.status;
  const parsed = errorBodySchema.safeParse(cause.response?.data);
  const body = parsed.success ? parsed.data : {};

  return {
    code: body.code ?? (status && status >= 500 ? 'INTERNAL_ERROR' : 'UNKNOWN'),
    kind: 'ApiError',
    message: body.message ?? cause.message,
    ...(body.details ? { details: body.details } : {}),
    ...(status === undefined ? {} : { status }),
  };
};

/** A promise's outcome as a `Result` with an `ApiError`: for `mutateAsync` in forms. */
export const settle = <T>(promise: Promise<T>): Promise<Result<T, ApiError>> =>
  fromPromise(promise, toApiError);

const validated =
  <T>(path: string, schema: ResponseSchema<T>) =>
  (data: unknown): Result<T, ApiError> =>
    // Runtime-validate every API response.
    fromSafeParse(schema.safeParse(data), (issues) => ({
      code: 'INVALID_RESPONSE',
      kind: 'ApiError' as const,
      message: `Unexpected response from ${path}: ${issues.message}`,
    }));

/**
 * Builds an API client. Nothing happens at import: the browser's is created in the app's
 * providers, a Server Component builds one per request (`@Api/server`), and tests their own.
 * In the browser, a 401 first renews the session once (`refresh`: single-flight, Web Lock
 * across tabs) and replays the call.
 */
export const createApiClient = (options: ApiClientOptions): ApiClient => {
  const { baseURL, headers, refresh, timeout = 10_000 } = options;
  const http = axios.create({ baseURL, headers: { ...headers }, timeout });

  const attempt = (config: AxiosRequestConfig) =>
    fromPromise(http.request<unknown>(config), (cause): unknown => cause);

  const isExpiredSession = (cause: unknown, path: string) =>
    axios.isAxiosError(cause) && cause.response?.status === 401 && !AUTH_ROUTE.test(path);

  const request = async (config: AxiosRequestConfig): Promise<Result<unknown, ApiError>> => {
    const path = config.url ?? '';
    const first = await attempt(config);
    const replayed =
      !first.ok && refresh && isExpiredSession(first.error, path) && (await refresh())
        ? await attempt(config)
        : first;

    return replayed.ok ? ok(replayed.value.data) : err(toApiError(replayed.error));
  };

  return {
    get: async (path, schema) =>
      flatMap(await request({ method: 'get', url: path }), validated(path, schema)),
    post: async (path, body, schema) =>
      flatMap(await request({ data: body, method: 'post', url: path }), validated(path, schema)),
    send: async (path, body) =>
      map(await request({ data: body, method: 'post', url: path }), () => undefined),
  };
};
