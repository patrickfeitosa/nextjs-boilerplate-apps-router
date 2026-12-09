import { HttpResponse, http } from 'msw';
import type { CurrentUser, LoginChallenge } from '@Schemas/auth';
import type { Health } from '@Schemas/health';

// Fixtures are plain data so Playwright can reuse them (see e2e/support/mock-api.ts).
export const healthFixture: Health = { status: 'ok' };

/** A logged-in member, as the NestJS boilerplate's /api/me answers. */
export const currentUserFixture: CurrentUser = {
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
};

export const loginChallengeFixture: LoginChallenge = {
  challengeId: '6f1c2a5e-0000-4000-8000-0000000000c1',
  expiresAt: '2030-01-01T10:10:00.000Z',
  sentTo: 'a***@example.com',
};

/** The one code the mocked API accepts. */
export const LOGIN_CODE_FIXTURE = '123456';

export const handlers = [
  http.get('*/api/health', () => HttpResponse.json(healthFixture)),
  http.post('*/api/auth/register', () => new HttpResponse(null, { status: 202 })),
  http.post('*/api/auth/login', () => HttpResponse.json(loginChallengeFixture)),
  http.post('*/api/auth/login/verify', async ({ request }) => {
    const { code } = (await request.json()) as { code?: string };

    return code === LOGIN_CODE_FIXTURE
      ? HttpResponse.json(currentUserFixture)
      : HttpResponse.json(
          { code: 'INVALID_OR_EXPIRED_TOKEN', details: { attemptsLeft: 4 }, message: 'Wrong code' },
          { status: 400 },
        );
  }),
  http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })),
  http.get('*/api/me', () => HttpResponse.json(currentUserFixture)),
];
