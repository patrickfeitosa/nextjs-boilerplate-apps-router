export type VerifyEmailProps = Readonly<{
  /** From the emailed link's `?token=`. */
  token?: string | undefined;
}>;
