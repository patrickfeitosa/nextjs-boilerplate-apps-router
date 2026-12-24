import type { RegisterInput } from '@Schemas/auth';

/** Which field an API error belongs under; anything else is shown above the form. */
export const FIELD_BY_CODE: Readonly<Record<string, keyof RegisterInput>> = {
  INVALID_EMAIL: 'email',
  INVALID_NAME: 'name',
  INVALID_USERNAME: 'username',
  USERNAME_TAKEN: 'username',
  WEAK_PASSWORD: 'password',
};
