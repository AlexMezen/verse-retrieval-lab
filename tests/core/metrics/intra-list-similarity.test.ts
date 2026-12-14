import { describe, expect, it } from 'vitest';
import { intraListSimilarity } from '../../../src/core/metrics/intra-list-similarity';
import { index, single, verses } from '../../support/metrics';

describe('intra-list similarity@5', () => {
  it('is the mean cosine over all pairs', () => {
    const shown = [verses.a, verses.b, verses.c];

    expect(intraListSimilarity.compute({ verses: shown, evalCase: single, index })).toBeCloseTo(
      1 / 3,
    );
  });

  it('is 0 when there is no pair', () => {
    expect(intraListSimilarity.compute({ verses: [verses.a], evalCase: single, index })).toBe(0);
    expect(intraListSimilarity.appliesTo(single)).toBe(true);
  });
});
