import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  combine,
  err,
  flatMap,
  fromPromise,
  fromSafeParse,
  map,
  mapErr,
  match,
  ok,
  okVoid,
  tryCatch,
  unwrapOrThrow,
} from './result';
import type { Result } from './result.types';

// Annotated return types keep both cases in the type (a plain annotated `const` would narrow).
const outcome = (result: Result<number, string>): Result<number, string> => result;
const success = outcome(ok(2));
const failure = outcome(err('boom'));

describe('result', () => {
  it('wraps a success value', () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 });
  });

  it('wraps an error', () => {
    expect(err({ code: 'X' })).toEqual({ error: { code: 'X' }, ok: false });
  });

  it('represents success without a value', () => {
    expect(okVoid()).toEqual({ ok: true, value: undefined });
  });

  describe('map', () => {
    it('transforms a success', () => {
      expect(map(success, (value) => value * 10)).toEqual(ok(20));
    });

    it('passes an error through', () => {
      expect(map(failure, (value) => value * 10)).toBe(failure);
    });
  });

  describe('mapErr', () => {
    it('transforms an error', () => {
      expect(mapErr(failure, (error) => error.toUpperCase())).toEqual(err('BOOM'));
    });

    it('passes a success through', () => {
      expect(mapErr(success, (error) => error.toUpperCase())).toBe(success);
    });
  });

  describe('flatMap', () => {
    const half = (value: number): Result<number, 'odd'> =>
      value % 2 === 0 ? ok(value / 2) : err('odd');

    it('chains a step that succeeds', () => {
      expect(flatMap(success, half)).toEqual(ok(1));
    });

    it('returns the error of a step that fails', () => {
      expect(flatMap(ok(3), half)).toEqual(err('odd'));
    });

    it('skips the step after an earlier error', () => {
      expect(flatMap(failure, half)).toBe(failure);
    });
  });

  describe('match', () => {
    const describeResult = (result: Result<number, string>) =>
      match(result, { err: (error) => `error ${error}`, ok: (value) => `value ${value}` });

    it('folds a success', () => {
      expect(describeResult(success)).toBe('value 2');
    });

    it('folds an error', () => {
      expect(describeResult(failure)).toBe('error boom');
    });
  });

  describe('combine', () => {
    it('collects every value in order', () => {
      expect(combine([ok(1), ok('two')])).toEqual(ok([1, 'two']));
    });

    it('returns the first error', () => {
      expect(combine([ok(1), err('first'), err('second')])).toEqual(err('first'));
    });

    it('succeeds with an empty list', () => {
      expect(combine([])).toEqual(ok([]));
    });
  });

  describe('fromSafeParse', () => {
    const schema = z.object({ name: z.string() });
    const toError = () => 'invalid' as const;

    it('returns the parsed data', () => {
      expect(fromSafeParse(schema.safeParse({ name: 'a' }), toError)).toEqual(ok({ name: 'a' }));
    });

    it('maps the issues to an error', () => {
      expect(fromSafeParse(schema.safeParse({ name: 1 }), toError)).toEqual(err('invalid'));
    });
  });

  describe('tryCatch', () => {
    it('returns the value of code that does not throw', () => {
      expect(tryCatch(() => JSON.parse('{"a":1}'), String)).toEqual(ok({ a: 1 }));
    });

    it('returns what was thrown as an error', () => {
      expect(
        tryCatch(
          () => JSON.parse('{'),
          () => 'bad json',
        ),
      ).toEqual(err('bad json'));
    });
  });

  describe('fromPromise', () => {
    it('resolves to the value', async () => {
      await expect(fromPromise(Promise.resolve(1), String)).resolves.toEqual(ok(1));
    });

    it('resolves to the mapped rejection instead of rejecting', async () => {
      await expect(
        fromPromise(Promise.reject(new Error('down')), (cause) => (cause as Error).message),
      ).resolves.toEqual(err('down'));
    });
  });

  describe('unwrapOrThrow', () => {
    it('returns the value of a success', () => {
      expect(unwrapOrThrow(success)).toBe(2);
    });

    it('throws the error of a failure', () => {
      expect(() => unwrapOrThrow(failure)).toThrow('boom');
    });
  });
});
