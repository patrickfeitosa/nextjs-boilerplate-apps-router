import { createContext, useContext } from 'react';
import type { CurrentUser, Permission } from '@Schemas/auth';

export interface AuthState {
  /** Whether the user's role grants `permission` (the API checks again on every request). */
  can: (permission: Permission) => boolean;
  setUser: (user: CurrentUser | null) => void;
  /** The logged-in user, `null` when anonymous. */
  user: CurrentUser | null;
}

export const AuthContext = createContext<AuthState | null>(null);

/** The session as the app sees it. Provided by `AuthProvider` (in app/providers.tsx). */
export const useAuth = (): AuthState => {
  const state = useContext(AuthContext);

  if (!state) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return state;
};
