import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logOut, logOutEverywhere, meQueryKey } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

/** Ends this session (`logout`) or every session of the account (`logoutEverywhere`). */
export const useLogout = () => {
  const client = useApiClient();
  const queryClient = useQueryClient();

  // Cached data belongs to the old session: drop it all, and record that nobody is logged in.
  const forget = () => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== meQueryKey[0] });
    queryClient.setQueryData(meQueryKey, null);
  };

  const logout = useMutation({
    mutationFn: () => logOut(client).then(unwrapOrThrow),
    onSettled: forget,
  });
  const logoutEverywhere = useMutation({
    mutationFn: () => logOutEverywhere(client).then(unwrapOrThrow),
    onSettled: forget,
  });

  return { logout, logoutEverywhere };
};
