'use client';

import { useEffect, useMemo, useState } from 'react';
import { sessionRefresher } from '@Api/client';
import type { CurrentUser, Permission } from '@Schemas/auth';
import { AuthContext } from '@Hooks/useAuth';
import type { AuthProviderProps } from './AuthProvider.types';

export const AuthProvider = (props: AuthProviderProps) => {
  const { children, initialUser } = props;
  const [user, setUser] = useState<CurrentUser | null>(initialUser);

  // The server's view wins on every render it sends (after router.refresh(), a navigation).
  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // A refresh that failed (expired, revoked, deactivated) means nobody is logged in any more.
  useEffect(() => sessionRefresher.onSessionExpired(() => setUser(null)), []);

  const value = useMemo(
    () => ({
      can: (permission: Permission) => user?.permissions.includes(permission) ?? false,
      setUser,
      user,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
