'use client';

import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { settle } from '@Api/client';
import { type ResetPasswordInput, resetPasswordSchema } from '@Schemas/auth';
import { AuthCard } from '@Domain/AuthCard';
import { FormField } from '@Domain/FormField';
import { Button } from '@Ui/Button';
import { PasswordInput } from '@Ui/PasswordInput';
import { useHydrated } from '@Hooks/useHydrated';
import { usePasswordReset } from '@Hooks/usePasswordReset';
import { errorCodeOf, getAuthErrorKey } from '@Libs/api-error';
import { match } from '@Libs/result';
import type { ResetPasswordFormProps } from './ResetPasswordForm.types';

/** Opened from the reset email: a new password, after which every session is logged out. */
export const ResetPasswordForm = (props: ResetPasswordFormProps) => {
  const { token } = props;
  const { t } = useTranslation('auth');
  const router = useRouter();
  const hydrated = useHydrated();
  const { reset } = usePasswordReset();
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<ResetPasswordInput>({
    defaultValues: { confirm: '', password: '' },
    resolver: zodResolver(resetPasswordSchema),
  });

  const requestNew = (
    <Link className="underline" href="/forgot-password">
      {t('reset.requestNew')}
    </Link>
  );

  if (!token) {
    return (
      <AuthCard footer={requestNew} title={t('reset.title')}>
        <p className="text-sm">{t('reset.missingToken')}</p>
      </AuthCard>
    );
  }

  const onSubmit = async (values: ResetPasswordInput) =>
    match(await settle(reset.mutateAsync({ password: values.password, token })), {
      err: (error) =>
        setError(errorCodeOf(error) === 'WEAK_PASSWORD' ? 'password' : 'root', {
          message: getAuthErrorKey(error),
        }),
      ok: () => {
        toast.success(t('reset.success'));
        router.push('/login');
      },
    });

  const fieldError = (key: 'confirm' | 'password') => {
    const message = errors[key]?.message;

    return message
      ? t(message.startsWith('errors.') ? message : `validation.${message}`)
      : undefined;
  };

  return (
    <AuthCard footer={requestNew} subtitle={t('reset.subtitle')} title={t('reset.title')}>
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="contents" disabled={!hydrated}>
          <FormField error={fieldError('password')} id="password" label={t('reset.password')}>
            <PasswordInput
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
              hideLabel={t('hidePassword')}
              id="password"
              showLabel={t('showPassword')}
              {...register('password')}
            />
          </FormField>
          <FormField error={fieldError('confirm')} id="confirm" label={t('reset.confirm')}>
            <PasswordInput
              aria-invalid={Boolean(errors.confirm)}
              autoComplete="new-password"
              hideLabel={t('hidePassword')}
              id="confirm"
              showLabel={t('showPassword')}
              {...register('confirm')}
            />
          </FormField>
          {errors.root?.message ? (
            <p className="text-sm text-destructive" role="alert">
              {t(errors.root.message)}
            </p>
          ) : null}
          <Button disabled={reset.isPending} type="submit">
            {reset.isPending ? <Loader2 className="animate-spin" /> : null}
            {reset.isPending ? t('reset.submitting') : t('reset.submit')}
          </Button>
        </fieldset>
      </form>
    </AuthCard>
  );
};
