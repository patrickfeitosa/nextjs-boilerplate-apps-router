// Maps a failed API call to an i18n key (namespace `auth`). Helpers return keys, not text. Reads
// the API's error `code` (ApiError from @Api/client carries it) without importing the class, so
// lib/ stays free of other layers.

/** The identity flows' codes → keys in the `auth` namespace. */
const AUTH_KEY_BY_CODE: Readonly<Record<string, string>> = {
  ACCOUNT_DEACTIVATED: 'errors.accountDeactivated',
  EMAIL_NOT_VERIFIED: 'errors.emailNotVerified',
  FORBIDDEN: 'errors.forbidden',
  INVALID_CREDENTIALS: 'errors.invalidCredentials',
  INVALID_EMAIL: 'errors.invalidEmail',
  INVALID_NAME: 'errors.invalidName',
  INVALID_OR_EXPIRED_TOKEN: 'errors.invalidOrExpired',
  INVALID_USERNAME: 'errors.invalidUsername',
  RATE_LIMITED: 'errors.rateLimited',
  TOO_MANY_ATTEMPTS: 'errors.tooManyAttempts',
  UNAUTHENTICATED: 'errors.unauthenticated',
  USERNAME_TAKEN: 'errors.usernameTaken',
  WEAK_PASSWORD: 'errors.weakPassword',
};

const codeOf = (error: unknown): string | undefined => {
  const code = (error as { code?: unknown } | null)?.code;

  return typeof code === 'string' ? code : undefined;
};

/** The i18n key (namespace `auth`) for a failed identity call. */
export const getAuthErrorKey = (error: unknown): string => {
  const code = codeOf(error);

  return (code && AUTH_KEY_BY_CODE[code]) || 'errors.unknown';
};

/** The API's error code, for flows that branch on it (e.g. EMAIL_NOT_VERIFIED). */
export const errorCodeOf = (error: unknown): string | undefined => codeOf(error);

/** How many login-code attempts are left, when the API said so. */
export const attemptsLeftOf = (error: unknown): number | undefined => {
  const attempts = (error as { details?: { attemptsLeft?: unknown } } | null)?.details
    ?.attemptsLeft;

  return typeof attempts === 'number' ? attempts : undefined;
};
