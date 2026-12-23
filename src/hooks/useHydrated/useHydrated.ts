import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// false while the server HTML is on screen and React has not hydrated yet, true afterwards (and
// on any client-only render). Forms disable their fields until then: input typed before
// hydration never reaches react-hook-form (its listeners are not attached yet), and a click
// would submit the form natively, with the values in the URL.
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
