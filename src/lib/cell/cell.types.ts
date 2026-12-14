export type Listener = () => void;

/**
 * One observable value. `update` replaces it with a new value derived from the current one
 * (never changes it in place) and notifies subscribers; `subscribe` returns its own cleanup.
 * The shape `useSyncExternalStore(cell.subscribe, cell.get)` expects.
 */
export type Cell<T> = Readonly<{
  get: () => T;
  subscribe: (listener: Listener) => () => void;
  update: (next: (current: T) => T) => void;
}>;
