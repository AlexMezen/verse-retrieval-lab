import { describe, expect, it } from 'vitest';
import { exposureGini } from '../../../src/core/metrics/exposure-gini';

const gini = (lists: readonly (readonly string[])[], corpusSize: number): number =>
  exposureGini.compute({ lists, corpusSize });

describe('exposure Gini', () => {
  it('is 0 when every verse is shown equally often', () => {
    expect(gini([['a'], ['b']], 2)).toBeCloseTo(0);
  });

  it('matches the pairwise difference formula, counting unseen verses', () => {
    expect(gini([['a'], ['a']], 2)).toBeCloseTo(0.5);
    expect(gini([['a'], ['a'], ['a'], ['b']], 4)).toBeCloseTo(0.625);
  });

  it('is 0 when nothing is shown', () => {
    expect(gini([], 3)).toBe(0);
  });
});
