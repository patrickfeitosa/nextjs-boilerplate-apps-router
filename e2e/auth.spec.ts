import { expect, test } from '@playwright/test';
import { LOGIN_CODE_FIXTURE } from '@Test/msw/handlers';
import { mockAuthApi } from './support/mock-api';

// The browser side of the identity flows against a mocked API (the NestJS boilerplate's routes).
test.describe('accounts', () => {
  test.beforeEach(async ({ page }) => {
    await mockAuthApi(page);
  });

  test('sign-up sends you to check your email', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('Name', { exact: true }).fill('Ada Lovelace');
    await page.getByLabel('Username', { exact: true }).fill('ada');
    await page.getByLabel('Email', { exact: true }).fill('ada@example.com');
    await page.getByLabel('Password', { exact: true }).fill('correct horse battery staple');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/register\/check-email\?email=ada%40example\.com/);
    await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible();
  });

  test('logging in takes the password, then the emailed code', async ({ page }) => {
    await page.goto('/login?next=%2Faccount');
    await page.getByLabel('Email or username', { exact: true }).fill('ada');
    await page.getByLabel('Password', { exact: true }).fill('correct horse battery staple');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL(/\/login\/code\?/);
    await expect(page.getByText('We sent a 6-digit code to a***@example.com')).toBeVisible();

    await page.getByLabel('Login code').fill('000000');
    await expect(page.getByText('Wrong code. 4 attempts left.')).toBeVisible();

    const verified = page.waitForResponse('**/api/auth/login/verify');
    await page.getByLabel('Login code').fill(LOGIN_CODE_FIXTURE);
    expect((await verified).status()).toBe(200);
  });

  test('a page that needs a login sends visitors to log in, keeping where they were going', async ({
    page,
  }) => {
    await page.goto('/account');

    await expect(page).toHaveURL(/\/login\?next=%2Faccount$/);
  });
});
