import { useMutation } from '@tanstack/react-query';
import { forgotPassword, resetPassword } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

/** "Forgot password" (`request`, always 202) and the new password from the emailed link (`reset`). */
export const usePasswordReset = () => {
  const client = useApiClient();
  const request = useMutation({
    mutationFn: (email: string) => forgotPassword(client, email).then(unwrapOrThrow),
  });
  const reset = useMutation({
    mutationFn: (input: { readonly password: string; readonly token: string }) =>
      resetPassword(client, input).then(unwrapOrThrow),
  });

  return { request, reset };
};
