'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { settle } from '@Api/client';
import { Button } from '@Ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@Ui/DropdownMenu';
import { useAuth } from '@Hooks/useAuth';
import { useLogout } from '@Hooks/useLogout';

/** Login / sign-up for visitors; the account menu (account, admin, log out) for users. */
export const UserMenu = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { user } = useAuth();
  const { logout } = useLogout();

  if (!user) {
    return (
      <>
        <Button asChild size="sm" variant="ghost">
          <Link href="/login">{t('user.login')}</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/register">{t('user.register')}</Link>
        </Button>
      </>
    );
  }

  const handleLogout = async () => {
    // Logged out locally either way (the hook forgets the session on settle); the result is not needed.
    await settle(logout.mutateAsync());
    toast.success(t('user.loggedOut'));
    router.push('/');
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-label={t('user.menu', { name: user.name })} size="sm" variant="ghost">
          <UserRound />
          <span className="max-w-32 truncate">{user.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <span className="block truncate">{user.name}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            @{user.username}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">
            <UserRound />
            {t('user.account')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout}>
          <LogOut />
          {t('user.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
