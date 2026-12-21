'use client';

import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { settle } from '@Api/client';
import { type RegisterInput, registerSchema } from '@Schemas/auth';
import { AuthCard } from '@Domain/AuthCard';
import { FormField } from '@Domain/FormField';
import { Button } from '@Ui/Button';
import { Input } from '@Ui/Input';
import { PasswordInput } from '@Ui/PasswordInput';
import { useHydrated } from '@Hooks/useHydrated';
import { useRegister } from '@Hooks/useRegister';
import { errorCodeOf, getAuthErrorKey } from '@Libs/api-error';
import { match } from '@Libs/result';
import { FIELD_BY_CODE } from './RegisterForm.constants';

export const RegisterForm = () => {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const hydrated = useHydrated();
  const registration = useRegister();
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<RegisterInput>({
    defaultValues: { email: '', name: '', password: '', username: '' },
    resolver: zodResolver(registerSchema),
  });

  const fieldError = (key: keyof RegisterInput) => {
    const message = errors[key]?.message;

    return message
      ? t(message.startsWith('errors.') ? message : `validation.${message}`)
      : undefined;
  };

  const onSubmit = async (values: RegisterInput) =>
    match(await settle(registration.mutateAsync(values)), {
      err: (error) =>
        setError(FIELD_BY_CODE[errorCodeOf(error) ?? ''] ?? 'root', {
          message: getAuthErrorKey(error),
        }),
      ok: () =>
        router.push(`/register/check-email?email=${encodeURIComponent(values.email.trim())}`),
    });

  return (
    <AuthCard
      footer={
        <p>
          {t('register.haveAccount')}{' '}
          <Link className="underline" href="/login">
            {t('register.login')}
          </Link>
        </p>
      }
      subtitle={t('register.subtitle')}
      title={t('register.title')}
    >
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="contents" disabled={!hydrated}>
          <FormField error={fieldError('name')} id="name" label={t('register.name')}>
            <Input
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              id="name"
              {...register('name')}
            />
          </FormField>
          <FormField
            error={fieldError('username')}
            hint={t('register.usernameHint')}
            id="username"
            label={t('register.username')}
          >
            <Input
              aria-invalid={Boolean(errors.username)}
              autoCapitalize="none"
              autoComplete="username"
              id="username"
              {...register('username')}
            />
          </FormField>
          <FormField error={fieldError('email')} id="email" label={t('register.email')}>
            <Input
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              id="email"
              type="email"
              {...register('email')}
            />
          </FormField>
          <FormField
            error={fieldError('password')}
            hint={t('register.passwordHint')}
            id="password"
            label={t('register.password')}
          >
            <PasswordInput
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
              hideLabel={t('hidePassword')}
              id="password"
              showLabel={t('showPassword')}
              {...register('password')}
            />
          </FormField>
          {errors.root?.message ? (
            <p className="text-sm text-destructive" role="alert">
              {t(errors.root.message)}
            </p>
          ) : null}
          <Button disabled={registration.isPending} type="submit">
            {registration.isPending ? <Loader2 className="animate-spin" /> : null}
            {registration.isPending ? t('register.submitting') : t('register.submit')}
          </Button>
        </fieldset>
      </form>
    </AuthCard>
  );
};
