'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { settle } from '@Api/client';
import { AuthCard } from '@Domain/AuthCard';
import { Button } from '@Ui/Button';
import { useResendVerification } from '@Hooks/useResendVerification';
import type { CheckEmailNoticeProps } from './CheckEmailNotice.types';

const RESEND_COOLDOWN_SECONDS = 30;

/** After sign-up: "check your inbox", with a rate-limited "send it again". */
export const CheckEmailNotice = (props: CheckEmailNoticeProps) => {
  const { email } = props;
  const { t } = useTranslation('auth');
  const resend = useResendVerification();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email) {
      return;
    }

    // The API answers 202 whatever happens (it reveals nothing); the cooldown starts either way.
    await settle(resend.mutateAsync(email));
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  return (
    <AuthCard
      footer={
        <Link className="underline" href="/login">
          {t('checkEmail.backToLogin')}
        </Link>
      }
      title={t('checkEmail.title')}
    >
      <MailCheck aria-hidden="true" className="size-10 text-muted-foreground" />
      <p className="text-sm">
        {email ? t('checkEmail.body', { email }) : t('checkEmail.bodyGeneric')}
      </p>
      {email ? (
        <div className="flex flex-col gap-1">
          <Button
            disabled={cooldown > 0 || resend.isPending}
            onClick={handleResend}
            type="button"
            variant="outline"
          >
            {t('checkEmail.resend')}
          </Button>
          {resend.isSuccess ? (
            <p className="text-sm text-muted-foreground" role="status">
              {t('checkEmail.resent')}
              {cooldown > 0 ? ` ${t('checkEmail.resendIn', { seconds: cooldown })}` : ''}
            </p>
          ) : null}
        </div>
      ) : null}
    </AuthCard>
  );
};
