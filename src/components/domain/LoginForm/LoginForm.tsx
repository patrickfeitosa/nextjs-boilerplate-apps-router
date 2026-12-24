'use client';

import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { settle } from '@Api/client';
import { type LoginInput, loginSchema } from '@Schemas/auth';
import { AuthCard } from '@Domain/AuthCard';
import { FormField } from '@Domain/FormField';
import { Button } from '@Ui/Button';
import { Input } from '@Ui/Input';
import { PasswordInput } from '@Ui/PasswordInput';
import { useHydrated } from '@Hooks/useHydrated';
import { useLogin } from '@Hooks/useLogin';
import { useResendVerification } from '@Hooks/useResendVerification';
import { errorCodeOf, getAuthErrorKey } from '@Libs/api-error';
import { match } from '@Libs/result';
import type { LoginFormProps } from './LoginForm.types';

/** Step one: email or username and password. The API then emails a code (step two). */
export const LoginForm = (props: LoginFormProps) => {
  const { next } = props;
  const { t } = useTranslation('auth');
  const router = useRouter();
  const hydrated = useHydrated();
  const { start } = useLogin();
  const resend = useResendVerification();
  const {
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    setError,
  } = useForm<LoginInput>({
    defaultValues: { identifier: '', password: '' },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) =>
    match(await settle(start.mutateAsync(values)), {
      err: (error) =>
        setError('root', {
          message: getAuthErrorKey(error),
          type: errorCodeOf(error) ?? 'unknown',
        }),
      ok: (challenge) =>
        router.push(
          `/login/code?${new URLSearchParams({ challenge: challenge.challengeId, next, sentTo: challenge.sentTo })}`,
        ),
    });

  const identifier = getValues('identifier').trim();
  const needsVerification = errors.root?.type === 'EMAIL_NOT_VERIFIED' && identifier.includes('@');

  return (
    <AuthCard
      footer={
        <>
          <Link className="underline" href="/forgot-password">
            {t('login.forgot')}
          </Link>
          <p>
            {t('login.noAccount')}{' '}
            <Link className="underline" href="/register">
              {t('login.register')}
            </Link>
          </p>
        </>
      }
      subtitle={t('login.subtitle')}
      title={t('login.title')}
    >
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="contents" disabled={!hydrated}>
          <FormField
            error={errors.identifier?.message && t(`validation.${errors.identifier.message}`)}
            id="identifier"
            label={t('login.identifier')}
          >
            <Input
              aria-invalid={Boolean(errors.identifier)}
              autoCapitalize="none"
              autoComplete="username"
              id="identifier"
              {...register('identifier')}
            />
          </FormField>
          <FormField
            error={errors.password?.message && t(`validation.${errors.password.message}`)}
            id="password"
            label={t('login.password')}
          >
            <PasswordInput
              aria-invalid={Boolean(errors.password)}
              autoComplete="current-password"
              hideLabel={t('hidePassword')}
              id="password"
              showLabel={t('showPassword')}
              {...register('password')}
            />
          </FormField>
          {errors.root?.message ? (
            <div className="flex flex-col gap-2" role="alert">
              <p className="text-sm text-destructive">{t(errors.root.message)}</p>
              {needsVerification ? (
                <Button
                  disabled={resend.isPending || resend.isSuccess}
                  onClick={() => resend.mutate(identifier)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {resend.isSuccess ? t('checkEmail.resent') : t('login.resendVerification')}
                </Button>
              ) : null}
            </div>
          ) : null}
          <Button disabled={start.isPending} type="submit">
            {start.isPending ? <Loader2 className="animate-spin" /> : null}
            {start.isPending ? t('login.submitting') : t('login.submit')}
          </Button>
        </fieldset>
      </form>
    </AuthCard>
  );
};
