import type { ReactElement, ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { QueryClientProvider } from '@tanstack/react-query';
import { type RenderOptions, render } from '@testing-library/react';
import { createApiClient } from '@Api/client';
import type { CurrentUser } from '@Schemas/auth';
import { AuthProvider } from '@Domain/AuthProvider';
import { ApiClientProvider } from '@Hooks/useApiClient';
import { createI18n } from '@I18n';
import { createQueryClient } from '@Libs/query-client';

type ProvidersOptions = RenderOptions &
  Readonly<{
    /** Who is logged in (`makeUser()`), or nobody (the default). */
    user?: CurrentUser | null;
  }>;

/** Fresh instances for one test: nothing (cache, language, client) is shared between tests. */
export const createTestContext = () => ({
  apiClient: createApiClient({ baseURL: '/api' }),
  i18n: createI18n(),
  queryClient: createQueryClient({
    queries: { gcTime: Number.POSITIVE_INFINITY, retry: false },
  }),
});

export const renderWithProviders = (ui: ReactElement, options: ProvidersOptions = {}) => {
  const { user = null, ...renderOptions } = options;
  const context = createTestContext();

  // As `wrapper`, so `rerender` keeps the providers.
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <I18nextProvider i18n={context.i18n}>
      <ApiClientProvider client={context.apiClient}>
        <QueryClientProvider client={context.queryClient}>
          <AuthProvider initialUser={user}>{children}</AuthProvider>
        </QueryClientProvider>
      </ApiClientProvider>
    </I18nextProvider>
  );

  return { ...render(ui, { wrapper, ...renderOptions }), ...context };
};
