import { type DefaultOptions, QueryClient } from '@tanstack/react-query';

const DEFAULT_OPTIONS = {
  queries: {
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 30_000,
  },
} as const satisfies DefaultOptions;

/** A QueryClient with the app's defaults; `overrides` are merged on top (tests turn off retries). */
export const createQueryClient = (overrides: DefaultOptions = {}) =>
  new QueryClient({
    defaultOptions: {
      ...overrides,
      mutations: { ...overrides.mutations },
      queries: { ...DEFAULT_OPTIONS.queries, ...overrides.queries },
    },
  });
