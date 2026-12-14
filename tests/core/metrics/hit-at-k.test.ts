import { describe, expect, it } from 'vitest';
import { hitAtK } from '../../../src/core/metrics/hit-at-k';
import { index, single, verses } from '../../support/metrics';

describe('hit@5', () => {
  it('is 1 when at least one verse is accepted and 0 otherwise', () => {
    expect(hitAtK.compute({ verses: [verses.b, verses.a], evalCase: single, index })).toBe(1);
    expect(hitAtK.compute({ verses: [verses.b, verses.c], evalCase: single, index })).toBe(0);
    expect(hitAtK.appliesTo(single)).toBe(true);
  });
});
