import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { useHydrated } from './useHydrated';

const Probe = () => <span>{String(useHydrated())}</span>;

describe('useHydrated', () => {
  it('is false in the server render', () => {
    expect(renderToString(<Probe />)).toContain('false');
  });

  it('is true once rendered in the browser', () => {
    expect(renderHook(() => useHydrated()).result.current).toBe(true);
  });
});
