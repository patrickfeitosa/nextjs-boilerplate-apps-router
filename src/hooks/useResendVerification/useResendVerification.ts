import { useMutation } from '@tanstack/react-query';
import { resendVerification } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

/** Asks for a new verification link (the API always answers 202, revealing nothing). */
export const useResendVerification = () => {
  const client = useApiClient();

  return useMutation({
    mutationFn: (email: string) => resendVerification(client, email).then(unwrapOrThrow),
  });
};
