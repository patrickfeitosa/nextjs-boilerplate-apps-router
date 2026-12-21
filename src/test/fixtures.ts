import type { ApiError } from '@Api/client';
import type { CurrentUser } from '@Schemas/auth';

/** A logged-in member as /api/me returns them; pass `role: 'admin'` and its permissions for an admin. */
export const makeUser = (overrides: Partial<CurrentUser> = {}): CurrentUser => ({
  createdAt: '2025-01-01T10:00:00.000Z',
  email: 'ada@example.com',
  id: '6f1c2a5e-0000-4000-8000-000000000001',
  locale: 'en',
  name: 'Ada Lovelace',
  permissions: [
    'task:create',
    'task:update:own',
    'task:delete:own',
    'task:complete:own',
    'user:read',
  ],
  role: 'member',
  status: 'active',
  username: 'ada',
  ...overrides,
});

/** A failed API call as mutations reject with it (an `ApiError`, plain data). */
export const makeApiError = (
  code: string,
  details?: Readonly<Record<string, unknown>>,
): ApiError => ({
  code,
  kind: 'ApiError',
  message: code,
  ...(details ? { details } : {}),
});
