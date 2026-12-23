import { describe, expect, it } from 'vitest';
import { firstParam } from './search-params';

describe('firstParam', () => {
  it('takes the first, trimmed value and drops empty ones', () => {
    expect(firstParam({ a: ' x ' }, 'a')).toBe('x');
    expect(firstParam({ a: ['1', '2'] }, 'a')).toBe('1');
    expect(firstParam({ a: '  ' }, 'a')).toBeUndefined();
    expect(firstParam({}, 'a')).toBeUndefined();
  });
});
