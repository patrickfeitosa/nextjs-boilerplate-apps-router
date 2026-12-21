import { useQuery } from '@tanstack/react-query';
import { getHealth } from '@Api/health';
import { useApiClient } from '@Hooks/useApiClient';
import { unwrapOrThrow } from '@Libs/result';

export const healthQueryKey = ['health'] as const;

// The one place an Err becomes a rejection: TanStack Query needs it to set `error`.
export const useHealth = () => {
  const client = useApiClient();

  return useQuery({
    queryFn: () => getHealth(client).then(unwrapOrThrow),
    queryKey: healthQueryKey,
  });
};
