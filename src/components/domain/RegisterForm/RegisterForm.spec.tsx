import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeApiError } from '@Test/fixtures';
import { renderWithProviders } from '@Test/render';
import { RegisterForm } from './RegisterForm';

const push = vi.fn();
const registerUser = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
vi.mock('@Hooks/useRegister', () => ({
  useRegister: () => ({ isPending: false, mutateAsync: registerUser }),
}));

const fill = async (
  values: Partial<Record<'Name' | 'Username' | 'Email' | 'Password', string>>,
) => {
  for (const [label, value] of Object.entries(values)) {
    await userEvent.type(screen.getByLabelText(label), value);
  }

  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
};

const valid = {
  Email: 'grace@example.com',
  Name: 'Grace Hopper',
  Password: 'correct horse battery',
  Username: 'grace',
};

describe('RegisterForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('validates with the same rules as the API, in the browser', async () => {
    renderWithProviders(<RegisterForm />);

    await fill({ Email: 'nope', Name: 'G', Password: 'short', Username: 'a b' });

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByText('Only letters, digits, dot, dash or underscore.')).toBeInTheDocument();
    expect(registerUser).not.toHaveBeenCalled();
  });

  it('refuses the username as the password', async () => {
    renderWithProviders(<RegisterForm />);

    await fill({ ...valid, Password: 'GRACEgrace', Username: 'gracegrace' });

    expect(
      await screen.findByText("Don't use your email or username as the password."),
    ).toBeInTheDocument();
  });

  it('signs up and moves on to "check your inbox"', async () => {
    registerUser.mockResolvedValue(undefined);
    renderWithProviders(<RegisterForm />);

    await fill(valid);

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith('/register/check-email?email=grace%40example.com'),
    );
  });

  it('puts a taken username under the username field', async () => {
    registerUser.mockRejectedValue(makeApiError('USERNAME_TAKEN'));
    renderWithProviders(<RegisterForm />);

    await fill(valid);

    expect(await screen.findByText('That username is taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true');
  });
});
