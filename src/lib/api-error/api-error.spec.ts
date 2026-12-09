import { describe, expect, it } from 'vitest';
import { attemptsLeftOf, errorCodeOf, getAuthErrorKey } from './api-error';

const withCode = (code: string) => Object.assign(new Error('x'), { code });

describe('getAuthErrorKey', () => {
  it('maps identity codes to auth keys and falls back to unknown', () => {
    expect(getAuthErrorKey(withCode('INVALID_CREDENTIALS'))).toBe('errors.invalidCredentials');
    expect(getAuthErrorKey(withCode('TOO_MANY_ATTEMPTS'))).toBe('errors.tooManyAttempts');
    expect(getAuthErrorKey(withCode('TASK_NOT_FOUND'))).toBe('errors.unknown');
    expect(getAuthErrorKey('nope')).toBe('errors.unknown');
  });

  it('exposes the code and the attempts left', () => {
    const wrongCode = Object.assign(withCode('INVALID_OR_EXPIRED_TOKEN'), {
      details: { attemptsLeft: 3 },
    });

    expect(errorCodeOf(wrongCode)).toBe('INVALID_OR_EXPIRED_TOKEN');
    expect(attemptsLeftOf(wrongCode)).toBe(3);
    expect(attemptsLeftOf(withCode('X'))).toBeUndefined();
  });
});
