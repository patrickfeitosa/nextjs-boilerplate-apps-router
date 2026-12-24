export type ResetPasswordFormProps = Readonly<{
  /** From the emailed link's `?token=`. */
  token?: string | undefined;
}>;
