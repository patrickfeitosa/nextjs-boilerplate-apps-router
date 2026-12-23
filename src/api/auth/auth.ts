import type { AxiosInstance } from 'axios';
import { apiClient } from '@Api/client';
import {
  type CurrentUser,
  currentUserSchema,
  type LoginChallenge,
  loginChallengeSchema,
  type RegisterInput,
} from '@Schemas/auth';

// Every call of the identity flows (the NestJS boilerplate's /api/auth routes). Tokens never
// appear here: the API sets and clears httpOnly cookies itself, and responses carry the user and
// expiry times only.

export type Locale = 'en' | 'pt';

const send = async (path: string, body?: unknown): Promise<void> => {
  await apiClient.post(path, body);
};

export const register = (input: RegisterInput & { locale: Locale }) =>
  send('/auth/register', input);

export const verifyEmail = (token: string) => send('/auth/verify-email', { token });

export const resendVerification = (email: string) => send('/auth/resend-verification', { email });

export const startLogin = async (input: {
  identifier: string;
  password: string;
}): Promise<LoginChallenge> =>
  loginChallengeSchema.parse((await apiClient.post('/auth/login', input)).data);

export const completeLogin = async (input: {
  challengeId: string;
  code: string;
}): Promise<CurrentUser> =>
  currentUserSchema.parse((await apiClient.post('/auth/login/verify', input)).data);

export const logOut = () => send('/auth/logout');

export const logOutEverywhere = () => send('/auth/logout-all');

export const forgotPassword = (email: string) => send('/auth/forgot-password', { email });

export const resetPassword = (input: { password: string; token: string }) =>
  send('/auth/reset-password', input);

/** `client`: the browser's by default; Server Components pass one that forwards the cookies. */
export const getCurrentUser = async (client: AxiosInstance = apiClient): Promise<CurrentUser> =>
  currentUserSchema.parse((await client.get('/me')).data);
