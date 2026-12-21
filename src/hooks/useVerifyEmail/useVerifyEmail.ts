import { useQuery } from '@tanstack/react-query';
import { verifyEmail } from '@Api/auth';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

/**
 * Follows the link from the verification email, once per token. A query, not a mutation: the
 * cache deduplicates it, so React's Strict Mode double effect (or a re-render) never sends the
 * single-use token twice, and it is never retried or refetched.
 */
export const useVerifyEmail = (token: string | undefined) => {
  const client = useApiClient();

  return useQuery({
    enabled: Boolean(token),
    gcTime: Number.POSITIVE_INFINITY,
    // A query needs data (undefined is not allowed): the answer is that the address is verified.
    queryFn: () =>
      verifyEmail(client, token ?? '')
        .then(unwrapOrThrow)
        .then(() => 'verified' as const),
    queryKey: ['verify-email', token] as const,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });
};
