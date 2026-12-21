import { useMutation } from '@tanstack/react-query';
import { verifyEmail } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

/** Follows the link from the verification email. */
export const useVerifyEmail = () => {
  const client = useApiClient();

  return useMutation({
    mutationFn: (token: string) => verifyEmail(client, token).then(unwrapOrThrow),
  });
};
