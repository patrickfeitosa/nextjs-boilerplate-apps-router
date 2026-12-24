'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { meQueryKey } from '@Api/auth';
import type { AuthProviderProps } from './AuthProvider.types';

/**
 * Keeps the cached user (`useAuth`) in step with the session: when the API refuses to renew it
 * (expired, revoked, deactivated), nobody is logged in any more. The user itself comes from the
 * Query cache, seeded by the server; nothing here holds state.
 */
export const AuthProvider = (props: AuthProviderProps) => {
  const { children, refresher } = props;
  const queryClient = useQueryClient();

  useEffect(
    () => refresher?.onSessionExpired(() => queryClient.setQueryData(meQueryKey, null)),
    [queryClient, refresher],
  );

  return children;
};
