'use client';

import { type PropsWithChildren, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import type { CurrentUser } from '@Schemas/auth';
import { AuthProvider } from '@Domain/AuthProvider';
import { Toaster } from '@Ui/Sonner';
import { createQueryClient } from '@Libs/query-client';

import '@I18n';

type ProvidersProps = PropsWithChildren<{
  /** The logged-in user as the server saw them, `null` when anonymous. */
  user: CurrentUser | null;
}>;

const Providers = (props: ProvidersProps) => {
  const { children, user } = props;
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialUser={user}>
        {children}
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default Providers;
