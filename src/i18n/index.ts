import { initReactI18next } from 'react-i18next';
import i18n from 'i18next';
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

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    defaultNS,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    lng: 'en',
    resources,
  });
}

export default i18n;
