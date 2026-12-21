'use client';

import { createContext, type ReactNode, useContext } from 'react';
import type { ApiClient } from '@Api/client';

const ApiClientContext = createContext<ApiClient | null>(null);

export type ApiClientProviderProps = Readonly<{
  children: ReactNode;
  client: ApiClient;
}>;

/** Makes one API client available to the hooks below it (the app's, or a test's own). */
export const ApiClientProvider = (props: ApiClientProviderProps) => {
  const { children, client } = props;

  return <ApiClientContext.Provider value={client}>{children}</ApiClientContext.Provider>;
};

export const useApiClient = (): ApiClient => {
  const client = useContext(ApiClientContext);

  if (!client) {
    throw new Error('useApiClient must be used inside <ApiClientProvider>');
  }

  return client;
};
