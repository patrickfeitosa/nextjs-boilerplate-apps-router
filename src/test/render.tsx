import type { ReactElement, ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { type RenderOptions, render } from '@testing-library/react';
import type { CurrentUser } from '@Schemas/auth';
import { AuthProvider } from '@Domain/AuthProvider';
import { createQueryClient } from '@Libs/query-client';

type ProvidersOptions = RenderOptions & {
  /** Who is logged in (`makeUser()`), or nobody (the default). */
  user?: CurrentUser | null;
};

export const renderWithProviders = (ui: ReactElement, options: ProvidersOptions = {}) => {
  const { user = null, ...renderOptions } = options;
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { gcTime: Number.POSITIVE_INFINITY, retry: false } });

  // As `wrapper`, so `rerender` keeps the providers.
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialUser={user}>{children}</AuthProvider>
    </QueryClientProvider>
  );

  return render(ui, { wrapper, ...renderOptions });
};
