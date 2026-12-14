/**
 * The outcome of an operation that can fail in an expected way. Expected failures (a 4xx, a
 * response that doesn't match its schema, a network error) are values, not exceptions: the type
 * says what can go wrong. Hooks are the one place that turns an `Err` back into a thrown error,
 * because TanStack Query needs a rejection to set its error state (`unwrapOrThrow`).
 */
export type Ok<T> = { readonly ok: true; readonly value: T };
export type Err<E> = { readonly ok: false; readonly error: E };
export type Result<T, E> = Ok<T> | Err<E>;
