'use client';

import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, MailCheck } from 'lucide-react';
import { settle } from '@Api/client';
import { type EmailInput, emailSchema } from '@Schemas/auth';
import { AuthCard } from '@Domain/AuthCard';
import { FormField } from '@Domain/FormField';
import { Button } from '@Ui/Button';
import { Input } from '@Ui/Input';
import { useHydrated } from '@Hooks/useHydrated';
import { usePasswordReset } from '@Hooks/usePasswordReset';
import { getAuthErrorKey } from '@Libs/api-error';

/** "Forgot password": always ends on "check your inbox", whether or not the account exists. */
export const ForgotPasswordForm = () => {
  const { t } = useTranslation('auth');
  const hydrated = useHydrated();
  const { request } = usePasswordReset();
  const {
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    setError,
  } = useForm<EmailInput>({ defaultValues: { email: '' }, resolver: zodResolver(emailSchema) });

  // Success shows the "check your inbox" card (request.isSuccess); only a failure needs handling.
  const onSubmit = async (values: EmailInput) => {
    const requested = await settle(request.mutateAsync(values.email.trim()));

    if (!requested.ok) {
      setError('root', { message: getAuthErrorKey(requested.error) });
    }
  };

  const backToLogin = (
    <Link className="underline" href="/login">
      {t('forgot.backToLogin')}
    </Link>
  );

  if (request.isSuccess) {
    return (
      <AuthCard footer={backToLogin} title={t('forgot.sentTitle')}>
        <MailCheck aria-hidden="true" className="size-10 text-muted-foreground" />
        <p className="text-sm" role="status">
          {t('forgot.sentBody', { email: getValues('email').trim() })}
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard footer={backToLogin} subtitle={t('forgot.subtitle')} title={t('forgot.title')}>
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="contents" disabled={!hydrated}>
          <FormField
            error={errors.email?.message && t(`validation.${errors.email.message}`)}
            id="email"
            label={t('forgot.email')}
          >
            <Input
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              id="email"
              type="email"
              {...register('email')}
            />
          </FormField>
          {errors.root?.message ? (
            <p className="text-sm text-destructive" role="alert">
              {t(errors.root.message)}
            </p>
          ) : null}
          <Button disabled={request.isPending} type="submit">
            {request.isPending ? <Loader2 className="animate-spin" /> : null}
            {request.isPending ? t('forgot.submitting') : t('forgot.submit')}
          </Button>
        </fieldset>
      </form>
    </AuthCard>
  );
};
