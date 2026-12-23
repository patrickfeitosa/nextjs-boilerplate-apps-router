import { useMutation } from '@tanstack/react-query';
import { resendVerification } from '@Api/auth';

/** Asks for a new verification link (the API always answers 202, revealing nothing). */
export const useResendVerification = () =>
  useMutation({ mutationFn: (email: string) => resendVerification(email) });
