import { describe, expect, it } from 'vitest';
import { cosine, dot, normalize } from '../../../src/core/vector/similarity';

const vector = (...values: number[]): Float32Array => Float32Array.from(values);

describe('similarity', () => {
  it('computes the dot product', () => {
    expect(dot(vector(1, 2, 3), vector(4, 5, 6))).toBe(32);
  });

  it('rejects vectors of different lengths', () => {
    expect(() => dot(vector(1), vector(1, 2))).toThrow(RangeError);
  });

  it('normalizes to unit length without changing the input', () => {
    const input = vector(3, 4);

    expect(Array.from(normalize(input))).toEqual([Math.fround(0.6), Math.fround(0.8)]);
    expect(Array.from(input)).toEqual([3, 4]);
  });

  it('ignores magnitude in cosine similarity', () => {
    expect(cosine(vector(2, 0), vector(5, 0))).toBeCloseTo(1);
    expect(cosine(vector(1, 0), vector(0, 9))).toBeCloseTo(0);
  });

  it.each([
    ['a zero vector', vector(0, 0)],
    ['a NaN value', vector(Number.NaN, 1)],
  ])('returns 0 instead of NaN for %s', (_, broken) => {
    expect(cosine(broken, vector(1, 0))).toBe(0);
  });
});
