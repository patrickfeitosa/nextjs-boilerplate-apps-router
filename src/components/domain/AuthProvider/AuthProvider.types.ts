import type { ReactNode } from 'react';
import type { SessionRefresher } from '@Api/client';

export type AuthProviderProps = Readonly<{
  children: ReactNode;
  /** The browser's refresher; a refresh the API refuses means nobody is logged in any more. */
  refresher?: SessionRefresher | undefined;
}>;
