import { describe, expect, it } from 'vitest';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { indexOf } from '../../support/fixtures';
import { describeRerankerContract } from './contract';

const index = indexOf({ a: [1, 0], b: [1, 0.01], c: [0, 1] });
const query = Float32Array.from([1, 0]);

describe('IdentityReranker', () => {
  it('keeps the most relevant candidates and reports their redundancy', () => {
    const ranked = new IdentityReranker().rerank({
      query,
      candidates: index.search(query, 3),
      index,
      limit: 2,
    });

    expect(ranked.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(ranked[0]?.redundancy).toBe(0);
    expect(ranked[1]?.redundancy).toBeCloseTo(1, 3);
  });
});

describeRerankerContract('IdentityReranker', () => new IdentityReranker());
