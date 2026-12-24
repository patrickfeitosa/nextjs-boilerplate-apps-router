export type CheckEmailNoticeProps = Readonly<{
  /** The address just used to sign up, when known (it comes from the URL, so it's untrusted). */
  email?: string | undefined;
}>;
