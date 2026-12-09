import type { Page } from '@playwright/test';
// Shares the fixtures with the Vitest/MSW layer so the two can't drift.
import {
  currentUserFixture,
  healthFixture,
  LOGIN_CODE_FIXTURE,
  loginChallengeFixture,
} from '@Test/msw/handlers';

export const mockApi = async (page: Page) => {
  await page.route('**/api/health', (route) => route.fulfill({ json: healthFixture }));
};

/**
 * The identity routes the browser calls (the NestJS boilerplate's /api/auth). Server Components
 * can't be mocked from here, so after a login the server still renders a visitor: these tests
 * follow the browser's flows, not the logged-in page.
 */
export const mockAuthApi = async (page: Page) => {
  await page.route('**/api/auth/register', (route) => route.fulfill({ status: 202 }));
  await page.route('**/api/auth/login', (route) => route.fulfill({ json: loginChallengeFixture }));
  await page.route('**/api/auth/login/verify', async (route) => {
    const { code } = route.request().postDataJSON() as { code?: string };

    await route.fulfill(
      code === LOGIN_CODE_FIXTURE
        ? { json: currentUserFixture }
        : {
            json: { code: 'INVALID_OR_EXPIRED_TOKEN', details: { attemptsLeft: 4 } },
            status: 400,
          },
    );
  });
};
