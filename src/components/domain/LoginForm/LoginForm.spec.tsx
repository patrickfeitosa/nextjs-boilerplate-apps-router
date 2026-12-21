import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeApiError } from '@Test/fixtures';
import { renderWithProviders } from '@Test/render';
import { LoginForm } from './LoginForm';

const push = vi.fn();
const startLogin = vi.fn();
const resend = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh: vi.fn(), replace: vi.fn() }),
}));
vi.mock('@Hooks/useLogin', () => ({
  useLogin: () => ({ complete: {}, start: { isPending: false, mutateAsync: startLogin } }),
}));
vi.mock('@Hooks/useResendVerification', () => ({
  useResendVerification: () => ({ isPending: false, isSuccess: false, mutate: resend }),
}));

const apiError = (code: string) => makeApiError(code);

const fillAndSubmit = async (identifier: string, password: string) => {
  await userEvent.type(screen.getByLabelText('Email or username'), identifier);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
};

describe('LoginForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks for both fields before calling the API', async () => {
    renderWithProviders(<LoginForm next="/" />);

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Enter your email or username.')).toBeInTheDocument();
    expect(startLogin).not.toHaveBeenCalled();
  });

  it('goes to the code step with the challenge, the masked address and next', async () => {
    startLogin.mockResolvedValue({ challengeId: 'c1', expiresAt: '', sentTo: 'a••@example.com' });
    renderWithProviders(<LoginForm next="/tasks/new" />);

    await fillAndSubmit('ada', 'correct horse');

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        '/login/code?challenge=c1&next=%2Ftasks%2Fnew&sentTo=a%E2%80%A2%E2%80%A2%40example.com',
      ),
    );
    expect(startLogin).toHaveBeenCalledWith({ identifier: 'ada', password: 'correct horse' });
  });

  it('shows the API error without saying which part was wrong', async () => {
    startLogin.mockRejectedValue(apiError('INVALID_CREDENTIALS'));
    renderWithProviders(<LoginForm next="/" />);

    await fillAndSubmit('ada', 'wrong');

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email/username or password.');
  });

  it('offers a new confirmation link to an unverified account', async () => {
    startLogin.mockRejectedValue(apiError('EMAIL_NOT_VERIFIED'));
    renderWithProviders(<LoginForm next="/" />);

    await fillAndSubmit('ada@example.com', 'correct horse');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Send a new confirmation link' }),
    );

    expect(resend).toHaveBeenCalledWith('ada@example.com');
  });
});
