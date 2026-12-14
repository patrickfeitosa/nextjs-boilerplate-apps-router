import { describe, expect, it, vi } from 'vitest';
import { createCell } from './cell';

describe('createCell', () => {
  it('starts with the initial value', () => {
    expect(createCell({ count: 0 }).get()).toEqual({ count: 0 });
  });

  it('replaces the value with the one derived from the current value', () => {
    const cell = createCell({ count: 1 });
    const before = cell.get();

    cell.update((current) => ({ count: current.count + 1 }));

    expect(cell.get()).toEqual({ count: 2 });
    expect(before).toEqual({ count: 1 });
  });

  it('notifies subscribers after a change', () => {
    const cell = createCell(0);
    const listener = vi.fn(() => cell.get());

    cell.subscribe(listener);
    cell.update((current) => current + 1);

    expect(listener).toHaveBeenCalledOnce();
    expect(listener).toHaveReturnedWith(1);
  });

  it('does not notify when the value stays the same', () => {
    const cell = createCell('idle');
    const listener = vi.fn();

    cell.subscribe(listener);
    cell.update((current) => current);

    expect(listener).not.toHaveBeenCalled();
  });

  it('stops notifying after unsubscribe', () => {
    const cell = createCell(0);
    const listener = vi.fn();
    const unsubscribe = cell.subscribe(listener);

    unsubscribe();
    cell.update((current) => current + 1);

    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps separate cells independent', () => {
    const first = createCell(0);
    const second = createCell(0);

    first.update((current) => current + 1);

    expect(second.get()).toBe(0);
  });
});
