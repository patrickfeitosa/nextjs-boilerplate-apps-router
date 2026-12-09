import type { ReactNode } from 'react';

export type AuthCardProps = {
  children: ReactNode;
  /** Below the content: links to the neighbouring flows. */
  footer?: ReactNode;
  subtitle?: string;
  title: string;
};
