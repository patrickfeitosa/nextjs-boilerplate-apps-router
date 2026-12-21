import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeApiError, makeUser } from '@Test/fixtures';
import { renderWithProviders } from '@Test/render';
import { LoginCodeForm } from './LoginCodeForm';

const replace = vi.fn();
const refresh = vi.fn();
const completeLogin = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh, replace }) }));
vi.mock('@Hooks/useLogin', () => ({
  useLogin: () => ({ complete: { isPending: false, mutateAsync: completeLogin }, start: {} }),
}));

const apiError = (code: string, details?: Readonly<Record<string, unknown>>) =>
  makeApiError(code, details);

const renderForm = () =>
  renderWithProviders(
    <LoginCodeForm challengeId="c1" next="/tasks/new" sentTo="a••@example.com" />,
  );

describe('LoginCodeForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('says where the code went and logs in as soon as the code is complete', async () => {
    completeLogin.mockResolvedValue(makeUser());
    renderForm();

    expect(screen.getByText(/a••@example\.com/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Login code'), '042137');

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/tasks/new'));
    expect(completeLogin).toHaveBeenCalledWith({ challengeId: 'c1', code: '042137' });
    expect(refresh).toHaveBeenCalled();
  });

  it('counts down the attempts left after a wrong code and clears the boxes', async () => {
    completeLogin.mockRejectedValue(apiError('INVALID_OR_EXPIRED_TOKEN', { attemptsLeft: 3 }));
    renderForm();

    await userEvent.type(screen.getByLabelText('Login code'), '000000');

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong code. 3 attempts left.');
    expect(screen.getByLabelText('Login code')).toHaveValue('');
  });

  it('locks the form after too many attempts and offers to start over', async () => {
    completeLogin.mockRejectedValue(apiError('TOO_MANY_ATTEMPTS'));
    renderForm();

    await userEvent.type(screen.getByLabelText('Login code'), '000000');

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many wrong codes');
    expect(screen.getByRole('button', { name: 'Log in' })).toBeDisabled();
    expect(screen.getByRole('link', { name: "Didn't get it? Start over" })).toHaveAttribute(
      'href',
      '/login?next=%2Ftasks%2Fnew',
    );
  });

  it('refuses an incomplete code without calling the API', async () => {
    renderForm();

    await userEvent.type(screen.getByLabelText('Login code'), '123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter the 6 digits from the email.',
    );
    expect(completeLogin).not.toHaveBeenCalled();
  });
});
