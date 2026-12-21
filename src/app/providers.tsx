'use client';

import { type PropsWithChildren, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { QueryClientProvider } from '@tanstack/react-query';
import { createApiClient, sessionRefresher } from '@Api/client';
import type { CurrentUser } from '@Schemas/auth';
import { AuthProvider } from '@Domain/AuthProvider';
import { Toaster } from '@Ui/Sonner';
import { ApiClientProvider } from '@Hooks/useApiClient';
import { createI18n } from '@I18n';
import { createQueryClient } from '@Libs/query-client';

type ProvidersProps = Readonly<
  PropsWithChildren<{
    /** The logged-in user as the server saw them, `null` when anonymous. */
    user: CurrentUser | null;
  }>
>;

/** The browser's composition root: every client-side instance is created once, here. */
const Providers = (props: ProvidersProps) => {
  const { children, user } = props;
  const [apiClient] = useState(() =>
    createApiClient({
      baseURL: '/api',
      // Only the browser renews sessions; the server render has nothing to refresh.
      refresh: typeof window === 'undefined' ? undefined : sessionRefresher.refresh,
    }),
  );
  const [i18n] = useState(() => createI18n());
  const [queryClient] = useState(() => createQueryClient());

  return (
    <I18nextProvider i18n={i18n}>
      <ApiClientProvider client={apiClient}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider initialUser={user}>
            {children}
            <Toaster />
          </AuthProvider>
        </QueryClientProvider>
      </ApiClientProvider>
    </I18nextProvider>
  );
};

export default Providers;
