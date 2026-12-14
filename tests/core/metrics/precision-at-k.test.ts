import { describe, expect, it } from 'vitest';
import { precisionAtK } from '../../../src/core/metrics/precision-at-k';
import { index, single, verses } from '../../support/metrics';

describe('precision@5', () => {
  it('is the share of accepted verses', () => {
    const shown = [verses.a, verses.b, verses.c, verses.d];

    expect(precisionAtK.compute({ verses: shown, evalCase: single, index })).toBe(0.5);
  });

  it('is 0 for an empty list and applies to every case', () => {
    expect(precisionAtK.compute({ verses: [], evalCase: single, index })).toBe(0);
    expect(precisionAtK.appliesTo(single)).toBe(true);
  });
});
