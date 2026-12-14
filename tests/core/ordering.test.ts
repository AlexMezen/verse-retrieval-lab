import { describe, expect, it } from 'vitest';
import { byScoreThenId, compareIds } from '../../src/core/ordering';

describe('ordering', () => {
  it('compares ids by code unit', () => {
    expect(['b', 'a', 'B'].sort(compareIds)).toEqual(['B', 'a', 'b']);
    expect(compareIds('a', 'a')).toBe(0);
  });

  it('puts higher scores first and ties in id order', () => {
    const sorted = [
      { id: 'b', score: 1 },
      { id: 'c', score: 2 },
      { id: 'a', score: 1 },
    ].sort(byScoreThenId);

    expect(sorted.map((entry) => entry.id)).toEqual(['c', 'a', 'b']);
  });
});
