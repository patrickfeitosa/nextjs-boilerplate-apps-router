import { useMutation, useQueryClient } from '@tanstack/react-query';
import { completeLogin, startLogin } from '@Api/auth';
import type { LoginInput } from '@Schemas/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { useAuth } from '@Hooks/useAuth';
import { unwrapOrThrow } from '@Libs/result';

/**
 * The two login steps: `start` checks the password and has a code emailed, `complete` sends the
 * code; on success the API sets the session cookies and the app knows the user.
 */
export const useLogin = () => {
  const client = useApiClient();
  const { setUser } = useAuth();
  const queryClient = useQueryClient();

  const start = useMutation({
    mutationFn: (input: LoginInput) => startLogin(client, input).then(unwrapOrThrow),
  });

  const complete = useMutation({
    mutationFn: (input: { readonly challengeId: string; readonly code: string }) =>
      completeLogin(client, input).then(unwrapOrThrow),
    onSuccess: (user) => {
      setUser(user);
      // Anything cached while anonymous may look different now (e.g. what the user may edit).
      void queryClient.invalidateQueries();
    },
  });

  return { complete, start };
};
