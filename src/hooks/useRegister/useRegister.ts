import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { type Locale, register } from '@Api/auth';
import type { RegisterInput } from '@Schemas/auth';

/** Signs up. Emails are written in the language the user signed up in. */
export const useRegister = () => {
  const { i18n } = useTranslation();

  return useMutation({
    mutationFn: (input: RegisterInput) =>
      register({ ...input, locale: (i18n.language === 'pt' ? 'pt' : 'en') as Locale }),
  });
};
