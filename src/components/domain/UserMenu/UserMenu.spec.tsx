import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeUser } from '@Test/fixtures';
import { renderWithProviders } from '@Test/render';
import { UserMenu } from './UserMenu';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

describe('UserMenu', () => {
  it('offers login and sign-up to visitors', () => {
    renderWithProviders(<UserMenu />);

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
  });

  it('shows members their account, without the admin entry', async () => {
    renderWithProviders(<UserMenu />, { user: makeUser() });

    await userEvent.click(screen.getByRole('button', { name: 'Account menu for Ada Lovelace' }));

    expect(await screen.findByRole('menuitem', { name: 'Your account' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeInTheDocument();
  });
});
