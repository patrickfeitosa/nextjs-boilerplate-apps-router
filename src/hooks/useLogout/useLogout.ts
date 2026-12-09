import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logOut, logOutEverywhere } from '@Api/auth';
import { useAuth } from '@Hooks/useAuth';

/** Ends this session (`logout`) or every session of the account (`logoutEverywhere`). */
export const useLogout = () => {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();

  const forget = () => {
    setUser(null);
    queryClient.clear();
  };

  const logout = useMutation({ mutationFn: () => logOut(), onSettled: forget });
  const logoutEverywhere = useMutation({
    mutationFn: () => logOutEverywhere(),
    onSettled: forget,
  });

  return { logout, logoutEverywhere };
};
