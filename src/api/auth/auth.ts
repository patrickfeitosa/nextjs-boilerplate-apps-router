import type { ApiClient, ApiError } from '@Api/client';
import {
  type CurrentUser,
  currentUserSchema,
  type LoginChallenge,
  loginChallengeSchema,
  type RegisterInput,
} from '@Schemas/auth';
import type { Result } from '@Libs/result';

// Every call of the identity flows (the NestJS boilerplate's /api/auth routes). Tokens never
// appear here: the API sets and clears httpOnly cookies itself, and responses carry the user and
// expiry times only. Each function takes the client and returns a `Result`; none throws.

export type Locale = 'en' | 'pt';

type Outcome<T> = Promise<Result<T, ApiError>>;

export const register = (client: ApiClient, input: RegisterInput & { readonly locale: Locale }) =>
  client.send('/auth/register', input);

export const verifyEmail = (client: ApiClient, token: string) =>
  client.send('/auth/verify-email', { token });

export const resendVerification = (client: ApiClient, email: string) =>
  client.send('/auth/resend-verification', { email });

export const startLogin = (
  client: ApiClient,
  input: { readonly identifier: string; readonly password: string },
): Outcome<LoginChallenge> => client.post('/auth/login', input, loginChallengeSchema);

export const completeLogin = (
  client: ApiClient,
  input: { readonly challengeId: string; readonly code: string },
): Outcome<CurrentUser> => client.post('/auth/login/verify', input, currentUserSchema);

export const logOut = (client: ApiClient) => client.send('/auth/logout');

export const logOutEverywhere = (client: ApiClient) => client.send('/auth/logout-all');

export const forgotPassword = (client: ApiClient, email: string) =>
  client.send('/auth/forgot-password', { email });

export const resetPassword = (
  client: ApiClient,
  input: { readonly password: string; readonly token: string },
) => client.send('/auth/reset-password', input);

/**
 * The Query cache key of "who is logged in" (`getCurrentUser`). Plain data in a framework-free
 * module, so the root layout (a Server Component) can seed it without importing any hook.
 */
export const meQueryKey = ['me'] as const;

/** The browser's client, or one a Server Component built that forwards the cookies. */
export const getCurrentUser = (client: ApiClient): Outcome<CurrentUser> =>
  client.get('/me', currentUserSchema);
