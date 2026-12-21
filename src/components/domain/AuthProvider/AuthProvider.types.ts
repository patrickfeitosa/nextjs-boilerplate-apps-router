import type { ReactNode } from 'react';
import type { CurrentUser } from '@Schemas/auth';

export type AuthProviderProps = Readonly<{
  children: ReactNode;
  /** The user as the server saw them for this request (`/api/me`), `null` when anonymous. */
  initialUser: CurrentUser | null;
}>;
