import type { Err, Ok, Result } from './result.types';

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });

export const err = <E>(error: E): Err<E> => ({ error, ok: false });

/** `ok(undefined)` for operations that succeed without a value. */
export const okVoid = (): Ok<void> => ({ ok: true, value: undefined });

/** Transforms the success value; an error passes through untouched. */
export const map = <T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> =>
  result.ok ? ok(fn(result.value)) : result;

/** Transforms the error; a success passes through untouched. */
export const mapErr = <T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> =>
  result.ok ? result : err(fn(result.error));

/** Chains a step that can fail: runs only on success, and its error joins the union. */
export const flatMap = <T, U, E, F>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, F>,
): Result<U, E | F> => (result.ok ? fn(result.value) : result);

/** Folds both cases into one value. */
export const match = <T, E, A, B = A>(
  result: Result<T, E>,
  handlers: { readonly err: (error: E) => B; readonly ok: (value: T) => A },
): A | B => (result.ok ? handlers.ok(result.value) : handlers.err(result.error));

type ValuesOf<R extends readonly Result<unknown, unknown>[]> = {
  readonly [K in keyof R]: R[K] extends Result<infer T, unknown> ? T : never;
};

type ErrorOf<R extends readonly Result<unknown, unknown>[]> =
  R[number] extends Result<unknown, infer E> ? E : never;

/** All values when every result succeeded, otherwise the first error (in order). */
export const combine = <const R extends readonly Result<unknown, unknown>[]>(
  results: R,
): Result<ValuesOf<R>, ErrorOf<R>> => {
  const failure = results.find((result) => !result.ok);

  return failure && !failure.ok
    ? err(failure.error as ErrorOf<R>)
    : ok(results.map((result) => (result as Ok<unknown>).value) as unknown as ValuesOf<R>);
};

/** The shape of a Zod `safeParse` result, without depending on Zod here. */
export type SafeParseLike<T, Issue> =
  | { readonly data: T; readonly success: true }
  | { readonly error: Issue; readonly success: false };

/** Turns a `schema.safeParse(...)` result into a `Result`, mapping the issues to a domain error. */
export const fromSafeParse = <T, Issue, E>(
  parsed: SafeParseLike<T, Issue>,
  toError: (issue: Issue) => E,
): Result<T, E> => (parsed.success ? ok(parsed.data) : err(toError(parsed.error)));

/** Runs code that may throw (a parser, a decoder) and returns its outcome as a value. */
export const tryCatch = <T, E>(fn: () => T, toError: (cause: unknown) => E): Result<T, E> => {
  try {
    return ok(fn());
  } catch (cause) {
    return err(toError(cause));
  }
};

/** Awaits a promise and returns its outcome as a value instead of rejecting. */
export const fromPromise = <T, E>(
  promise: Promise<T>,
  toError: (cause: unknown) => E,
): Promise<Result<T, E>> =>
  promise.then(
    (value) => ok(value),
    (cause: unknown) => err(toError(cause)),
  );

/**
 * The value of a success; throws the error of a failure. Only for the TanStack Query edge
 * (`queryFn`, `mutationFn`), which needs a rejection to set its `error` state.
 */
export const unwrapOrThrow = <T, E>(result: Result<T, E>): T => {
  if (result.ok) {
    return result.value;
  }

  throw result.error;
};
