'use client';

import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { settle } from '@Api/client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@Ui/AlertDialog';
import { Button } from '@Ui/Button';
import { Card, CardContent, CardHeader } from '@Ui/Card';
import { useAuth } from '@Hooks/useAuth';
import { useLogout } from '@Hooks/useLogout';

/** The logged-in user's details and "log out everywhere". */
export const AccountPanel = () => {
  const { i18n, t } = useTranslation(['account', 'common']);
  const router = useRouter();
  const { user } = useAuth();
  const { logoutEverywhere } = useLogout();

  if (!user) {
    return null;
  }

  const handleLogoutEverywhere = async () => {
    // Logged out locally either way (the hook forgets the session on settle); the result is not needed.
    await settle(logoutEverywhere.mutateAsync());
    toast.success(t('account:loggedOutEverywhere'));
    router.push('/login');
    router.refresh();
  };

  const rows = [
    [t('account:name'), user.name],
    [t('account:username'), `@${user.username}`],
    [t('account:email'), user.email],
    [t('account:role'), t(`common:roles.${user.role}`)],
    [
      t('account:since'),
      new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(
        new Date(user.createdAt),
      ),
    ],
  ] as const;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('account:title')}</h1>
      <Card>
        <CardContent>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div className="contents" key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                {/* A date: the server's time zone may differ from the browser's. */}
                <dd className="break-all" suppressHydrationWarning>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="font-semibold">{t('account:sessions')}</h2>
          <p className="text-sm text-muted-foreground">{t('account:sessionsBody')}</p>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">{t('account:logoutEverywhere')}</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('account:logoutEverywhere')}</AlertDialogTitle>
                <AlertDialogDescription>{t('account:sessionsBody')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('common:cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogoutEverywhere}>
                  {t('account:logoutEverywhere')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
};
