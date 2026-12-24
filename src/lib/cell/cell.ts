import type { Cell, Listener } from './cell.types';

/**
 * The one sanctioned mutable variable on the frontend. Code that must remember something
 * between calls outside React (a single-flight refresh, a sync engine's status) keeps it in a
 * cell instead of a loose `let`: the state is one immutable value, every change goes through
 * `update`, and subscribers are told about it.
 */
export const createCell = <T>(initial: T): Cell<T> => {
  // biome-ignore lint/plugin: the cell is the imperative shell: it holds the current immutable value
  let value = initial;
  const listeners = new Set<Listener>();

  return {
    get: () => value,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    update: (next) => {
      const updated = next(value);

      if (Object.is(updated, value)) {
        return;
      }

      value = updated;
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
};
