'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { settle } from '@Api/client';
import { LOGIN_CODE_LENGTH, loginCodeSchema } from '@Schemas/auth';
import { AuthCard } from '@Domain/AuthCard';
import { Button } from '@Ui/Button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@Ui/InputOTP';
import { Label } from '@Ui/Label';
import { useHydrated } from '@Hooks/useHydrated';
import { useLogin } from '@Hooks/useLogin';
import { attemptsLeftOf, errorCodeOf, getAuthErrorKey } from '@Libs/api-error';
import { match } from '@Libs/result';
import type { LoginCodeFormProps } from './LoginCodeForm.types';

const SLOTS: readonly number[] = Array.from({ length: LOGIN_CODE_LENGTH }, (_, index) => index);

/** Step two: the code from the email. A complete code submits on its own. */
export const LoginCodeForm = (props: LoginCodeFormProps) => {
  const { challengeId, next, sentTo } = props;
  const { t } = useTranslation('auth');
  const router = useRouter();
  const hydrated = useHydrated();
  const { complete } = useLogin();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const submit = async (value: string) => {
    if (!loginCodeSchema.safeParse({ code: value }).success) {
      setError(t('validation.codeInvalid'));

      return;
    }

    setError(null);

    match(await settle(complete.mutateAsync({ challengeId, code: value })), {
      err: (failure) => {
        const attemptsLeft = attemptsLeftOf(failure);

        setCode('');
        setLocked(errorCodeOf(failure) === 'TOO_MANY_ATTEMPTS');
        setError(
          attemptsLeft === undefined
            ? t(getAuthErrorKey(failure))
            : t('code.attemptsLeft', { count: attemptsLeft }),
        );
      },
      ok: (user) => {
        toast.success(t('code.welcome', { name: user.name }));
        router.replace(next);
        // Server Components (the header, the list) render again with the session.
        router.refresh();
      },
    });
  };

  return (
    <AuthCard
      footer={
        <Link className="underline" href={`/login?next=${encodeURIComponent(next)}`}>
          {t('code.startOver')}
        </Link>
      }
      subtitle={t('code.subtitle', { sentTo })}
      title={t('code.title')}
    >
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit(code);
        }}
      >
        <fieldset className="contents" disabled={!hydrated || locked}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="login-code">{t('code.label')}</Label>
            <InputOTP
              aria-describedby={error ? 'login-code-error' : undefined}
              aria-invalid={Boolean(error)}
              autoComplete="one-time-code"
              autoFocus
              id="login-code"
              maxLength={LOGIN_CODE_LENGTH}
              onChange={setCode}
              onComplete={(value: string) => void submit(value)}
              pattern={REGEXP_ONLY_DIGITS}
              value={code}
            >
              <InputOTPGroup>
                {SLOTS.map((index) => (
                  <InputOTPSlot aria-invalid={Boolean(error)} index={index} key={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {error ? (
              <p className="text-sm text-destructive" id="login-code-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <Button disabled={complete.isPending} type="submit">
            {complete.isPending ? <Loader2 className="animate-spin" /> : null}
            {complete.isPending ? t('code.submitting') : t('code.submit')}
          </Button>
        </fieldset>
      </form>
    </AuthCard>
  );
};
