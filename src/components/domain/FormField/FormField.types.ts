import type { ReactNode } from 'react';

export type FormFieldProps = Readonly<{
  children: ReactNode;
  /** Already translated; shown under the input and announced (role="alert"). */
  error?: string | undefined;
  hint?: string;
  /** The input's id: the label points at it and the error is wired through aria-describedby. */
  id: string;
  label: string;
}>;
