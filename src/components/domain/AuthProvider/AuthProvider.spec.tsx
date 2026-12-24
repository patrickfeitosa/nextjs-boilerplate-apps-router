import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createSessionRefresher } from '@Api/client';
import { useAuth } from '@Hooks/useAuth';
import { makeUser } from '@Test/fixtures';
import { renderWithProviders } from '@Test/render';
import { AuthProvider } from './AuthProvider';

const WhoIsLoggedIn = () => {
  const { user } = useAuth();

  return <p>{user ? user.username : 'nobody'}</p>;
};

describe('AuthProvider', () => {
  it('logs the cached user out when the API refuses to renew the session', async () => {
    const refresher = createSessionRefresher({ send: async () => 401 });

    renderWithProviders(<WhoIsLoggedIn />, { refresher, user: makeUser() });
    expect(screen.getByText('ada')).toBeVisible();

    await act(() => refresher.refresh());

    expect(await screen.findByText('nobody')).toBeVisible();
  });

  it('keeps the user when the API just did not answer', async () => {
    const refresher = createSessionRefresher({ send: async () => 503 });

    renderWithProviders(<WhoIsLoggedIn />, { refresher, user: makeUser() });
    await act(() => refresher.refresh());

    expect(screen.getByText('ada')).toBeVisible();
  });

  it('renders its children without a refresher (server render, tests)', () => {
    renderWithProviders(
      <AuthProvider>
        <p>content</p>
      </AuthProvider>,
    );

    expect(screen.getByText('content')).toBeVisible();
  });
});
