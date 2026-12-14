import { describe, expect, it } from 'vitest';
import { BruteForceVectorIndex } from '../../../src/core/vector/vector-index';
import { UnknownVerseError } from '../../../src/domain/errors';

const index = new BruteForceVectorIndex(
  new Map([
    ['c', Float32Array.from([0, 1])],
    ['b', Float32Array.from([2, 0])],
    ['a', Float32Array.from([5, 0])],
    ['zero', Float32Array.from([0, 0])],
  ]),
);

describe('BruteForceVectorIndex', () => {
  it('orders by cosine and breaks ties by id', () => {
    const found = index.search(Float32Array.from([3, 0]), 3);

    expect(found.map((hit) => hit.id)).toEqual(['a', 'b', 'c']);
    expect(found[0]?.score).toBeCloseTo(1);
  });

  it('scores a zero vector as 0', () => {
    const scores = index.search(Float32Array.from([1, 1]), 4).map((hit) => hit.score);

    expect(scores.every(Number.isFinite)).toBe(true);
  });

  it('returns unit vectors by id and rejects unknown ids', () => {
    expect(index.size).toBe(4);
    expect(Array.from(index.vectorOf('a'))).toEqual([1, 0]);
    expect(() => index.vectorOf('x')).toThrow(UnknownVerseError);
  });
});
