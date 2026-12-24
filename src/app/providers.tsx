'use client';

import { type PropsWithChildren, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import {
  type DehydratedState,
  HydrationBoundary,
  QueryClientProvider,
} from '@tanstack/react-query';
import { createApiClient, createBrowserSessionRefresher } from '@Api/client';
import { AuthProvider } from '@Domain/AuthProvider';
import { Toaster } from '@Ui/Sonner';
import { ApiClientProvider } from '@Hooks/useApiClient';
import { createI18n } from '@I18n';
import { createQueryClient } from '@Libs/query-client';

type ProvidersProps = Readonly<
  PropsWithChildren<{
    /** What the server already knows (the logged-in user, `['me']`), dehydrated by the layout. */
    state: DehydratedState;
  }>
>;

/** The browser's composition root: every client-side instance is created once, here. */
const Providers = (props: ProvidersProps) => {
  const { children, state } = props;
  // Only the browser renews sessions; the server render has nothing to refresh.
  const [refresher] = useState(() =>
    typeof window === 'undefined' ? undefined : createBrowserSessionRefresher(),
  );
  const [apiClient] = useState(() =>
    createApiClient({ baseURL: '/api', refresh: refresher?.refresh }),
  );
  const [i18n] = useState(() => createI18n());
  const [queryClient] = useState(() => createQueryClient());

  return (
    <I18nextProvider i18n={i18n}>
      <ApiClientProvider client={apiClient}>
        <QueryClientProvider client={queryClient}>
          {/* Newer server data (after a navigation or router.refresh()) replaces the cached copy. */}
          <HydrationBoundary state={state}>
            <AuthProvider refresher={refresher}>
              {children}
              <Toaster />
            </AuthProvider>
          </HydrationBoundary>
        </QueryClientProvider>
      </ApiClientProvider>
    </I18nextProvider>
  );
};

export default Providers;
