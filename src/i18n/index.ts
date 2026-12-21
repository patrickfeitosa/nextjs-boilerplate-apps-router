import { createInstance, type i18n } from 'i18next';
import enAccount from './locales/en/account.json';
import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enMain from './locales/en/main.json';
import ptAccount from './locales/pt/account.json';
import ptAuth from './locales/pt/auth.json';
import ptCommon from './locales/pt/common.json';
import ptMain from './locales/pt/main.json';

export const defaultNS = 'common';

export const resources = {
  en: { account: enAccount, auth: enAuth, common: enCommon, main: enMain },
  pt: { account: ptAccount, auth: ptAuth, common: ptCommon, main: ptMain },
} as const;

/**
 * A fresh i18next instance, ready to use (the resources are bundled, so `init` completes
 * synchronously). Nothing happens at import: the app's providers create one per React tree (so
 * concurrent server renders never share a language) and pass it to `<I18nextProvider>`; every
 * test and story gets its own.
 */
export const createI18n = (lng = 'en'): i18n => {
  const instance = createInstance({
    defaultNS,
    fallbackLng: 'en',
    initAsync: false,
    interpolation: { escapeValue: false },
    lng,
    resources,
  });

  void instance.init();

  return instance;
};
