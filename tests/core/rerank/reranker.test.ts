import { describe, expect, it } from 'vitest';
import { redundancyAgainst } from '../../../src/core/rerank/reranker';
import { indexOf } from '../../support/fixtures';

const index = indexOf({ a: [1, 0], b: [0, 1], c: [1, 1] });

describe('redundancyAgainst', () => {
  it('is 0 when nothing has been selected', () => {
    expect(redundancyAgainst('a', [], index)).toBe(0);
  });

  it('is the highest similarity to any selected verse', () => {
    const selected = [
      { id: 'b', score: 1 },
      { id: 'c', score: 1 },
    ];

    expect(redundancyAgainst('a', selected, index)).toBeCloseTo(Math.SQRT1_2);
  });
});
