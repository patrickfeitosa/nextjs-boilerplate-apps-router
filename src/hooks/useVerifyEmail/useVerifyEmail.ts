import { useMutation } from '@tanstack/react-query';
import { verifyEmail } from '@Api/auth';

/** Follows the link from the verification email. */
export const useVerifyEmail = () =>
  useMutation({ mutationFn: (token: string) => verifyEmail(token) });
