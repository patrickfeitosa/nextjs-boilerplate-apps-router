import type { ReactNode } from 'react';

type AccountLayoutProps = {
  children: ReactNode;
};

// The sign-up, login, password and account pages (a route group: the URLs have no prefix).
const AccountLayout = (props: AccountLayoutProps) => {
  const { children } = props;

  return <main className="min-h-screen bg-muted/40 px-6 pt-20 pb-12">{children}</main>;
};

export default AccountLayout;
