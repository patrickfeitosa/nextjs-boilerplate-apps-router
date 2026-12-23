'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { CircleCheck, CircleX, Loader2 } from 'lucide-react';
import { AuthCard } from '@Domain/AuthCard';
import { Button } from '@Ui/Button';
import { useVerifyEmail } from '@Hooks/useVerifyEmail';
import type { VerifyEmailProps } from './VerifyEmail.types';

/** Opened from the verification email: confirms the address as soon as the page loads. */
export const VerifyEmail = (props: VerifyEmailProps) => {
  const { token } = props;
  const { t } = useTranslation('auth');
  const verification = useVerifyEmail();
  const { mutate } = verification;
  // Strict Mode runs effects twice in development; the token is single-use, so send it once.
  const sent = useRef(false);

  useEffect(() => {
    if (token && !sent.current) {
      sent.current = true;
      mutate(token);
    }
  }, [mutate, token]);

  if (!token) {
    return (
      <AuthCard title={t('verify.failed')}>
        <p className="text-sm">{t('verify.missingToken')}</p>
      </AuthCard>
    );
  }

  if (verification.isSuccess) {
    return (
      <AuthCard title={t('verify.success')}>
        <CircleCheck aria-hidden="true" className="size-10 text-green-600" />
        <p className="text-sm">{t('verify.successBody')}</p>
        <Button asChild>
          <Link href="/login">{t('verify.login')}</Link>
        </Button>
      </AuthCard>
    );
  }

  if (verification.isError) {
    return (
      <AuthCard title={t('verify.failed')}>
        <CircleX aria-hidden="true" className="size-10 text-destructive" />
        <p className="text-sm">{t('verify.failedBody')}</p>
        <Button asChild variant="outline">
          <Link href="/login">{t('login.resendVerification')}</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t('verify.title')}>
      <Loader2 aria-hidden="true" className="size-8 animate-spin text-muted-foreground" />
    </AuthCard>
  );
};
