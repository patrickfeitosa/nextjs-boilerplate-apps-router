import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logOut, logOutEverywhere } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { useAuth } from '@Hooks/useAuth';
import { unwrapOrThrow } from '@Libs/result';

/** Ends this session (`logout`) or every session of the account (`logoutEverywhere`). */
export const useLogout = () => {
  const client = useApiClient();
  const { setUser } = useAuth();
  const queryClient = useQueryClient();

  const forget = () => {
    setUser(null);
    queryClient.clear();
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
