import { I18nextProvider } from 'react-i18next';
import type { Preview } from '@storybook/nextjs-vite';
import { createI18n } from '@I18n';

import '@Styles/global/index.css';

const preview: Preview = {
  decorators: [
    // A fresh instance per story render: a language change in one story never leaks into another.
    (Story) => (
      <I18nextProvider i18n={createI18n()}>
        <Story />
      </I18nextProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default preview;
