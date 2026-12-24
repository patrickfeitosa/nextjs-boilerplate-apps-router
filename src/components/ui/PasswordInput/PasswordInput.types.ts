import type * as React from 'react';

export type PasswordInputProps = Readonly<
  Omit<React.ComponentProps<'input'>, 'type'> & {
    /** Accessible labels of the reveal button, already translated. */
    hideLabel: string;
    showLabel: string;
  }
>;
