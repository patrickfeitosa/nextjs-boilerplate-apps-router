export type LoginCodeFormProps = Readonly<{
  challengeId: string;
  next: string;
  /** Where the code was sent, masked by the API (`a••@example.com`). */
  sentTo: string;
}>;
