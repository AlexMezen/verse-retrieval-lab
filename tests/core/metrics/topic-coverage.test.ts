import { describe, expect, it } from 'vitest';
import { topicCoverage } from '../../../src/core/metrics/topic-coverage';
import { compound, index, single, verses } from '../../support/metrics';

describe('topic coverage@5', () => {
  it('is the share of expected topics that are represented', () => {
    const half = { verses: [verses.c], evalCase: compound, index };
    const full = { verses: [verses.c, verses.b], evalCase: compound, index };

    expect(topicCoverage.compute(half)).toBe(0.5);
    expect(topicCoverage.compute(full)).toBe(1);
  });

  it('applies to compound cases only', () => {
    expect(topicCoverage.appliesTo(compound)).toBe(true);
    expect(topicCoverage.appliesTo(single)).toBe(false);
  });
});
