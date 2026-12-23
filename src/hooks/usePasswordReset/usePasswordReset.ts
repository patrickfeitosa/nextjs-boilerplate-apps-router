import { useMutation } from '@tanstack/react-query';
import { forgotPassword, resetPassword } from '@Api/auth';

/** "Forgot password" (`request`, always 202) and the new password from the emailed link (`reset`). */
export const usePasswordReset = () => {
  const request = useMutation({ mutationFn: (email: string) => forgotPassword(email) });
  const reset = useMutation({
    mutationFn: (input: { password: string; token: string }) => resetPassword(input),
  });

  return { request, reset };
};
