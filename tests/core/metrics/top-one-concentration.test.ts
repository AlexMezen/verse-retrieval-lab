import { describe, expect, it } from 'vitest';
import { topOneConcentration } from '../../../src/core/metrics/top-one-concentration';
import { lists } from '../../support/metrics';

describe('top-1 concentration', () => {
  it('is the share of queries won by the most frequent first verse', () => {
    expect(topOneConcentration.compute({ lists, corpusSize: 6 })).toBe(0.5);
    expect(topOneConcentration.compute({ lists: [], corpusSize: 6 })).toBe(0);
  });
});
