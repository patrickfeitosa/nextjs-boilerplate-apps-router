import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { dehydrate, QueryClient } from '@tanstack/react-query';
import { meQueryKey } from '@Api/auth';
import { getServerUser } from '@Api/server';
import { UserMenu } from '@Domain/UserMenu';
import Providers from './providers';

import '@Styles/global/index.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  description: 'Next.js App Router boilerplate',
  title: 'Next.js Boilerplate',
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

/** The server's answer to "who is logged in", as Query cache state for the browser to hydrate. */
const sessionState = async () => {
  const queryClient = new QueryClient();

  queryClient.setQueryData(meQueryKey, await getServerUser());

  return dehydrate(queryClient);
};

// Reads the session server-side (proxy.ts already refreshed an expired access token), so the
// first render already knows who is logged in.
const RootLayout = async (props: RootLayoutProps) => {
  const { children } = props;
  const state = await sessionState();

  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers state={state}>
          <header className="absolute top-4 right-4 z-10 flex items-center gap-1 rounded-md bg-background/90 p-1 shadow-sm">
            <UserMenu />
          </header>
          {children}
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;
