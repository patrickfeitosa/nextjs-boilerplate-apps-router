import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCurrentUser, meQueryKey } from '@Api/auth';
import type { CurrentUser, Permission } from '@Schemas/auth';
import { useApiClient } from '@Hooks/useApiClient';

// Who is logged in lives in the Query cache under `meQueryKey` (@Api/auth): the root layout puts
// the server's answer there (hydrated, so it wins on every render the server sends), login and
// logout write it with `setQueryData`, and an expired session sets it to `null`.

export type AuthState = Readonly<{
  /** Whether the user's role grants `permission` (the API checks again on every request). */
  can: (permission: Permission) => boolean;
  /** The logged-in user, `null` when anonymous. */
  user: CurrentUser | null;
}>;

/** The session as the app sees it. */
export const useAuth = (): AuthState => {
  const client = useApiClient();
  const { data: user = null } = useQuery({
    // Only runs when nothing seeded the cache; anonymous (401) is an answer, not an error.
    queryFn: async (): Promise<CurrentUser | null> => {
      const me = await getCurrentUser(client);

      if (me.ok) {
        return me.value;
      }

      if (me.error.status === 401) {
        return null;
      }

      throw me.error;
    },
    queryKey: meQueryKey,
    staleTime: Number.POSITIVE_INFINITY,
  });

  return useMemo(
    () => ({
      can: (permission: Permission) => user?.permissions.includes(permission) ?? false,
      user,
    }),
    [user],
  );
};
