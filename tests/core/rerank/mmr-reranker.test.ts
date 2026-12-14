import { describe, expect, it } from 'vitest';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { MmrReranker } from '../../../src/core/rerank/mmr-reranker';
import { InvalidConfigError } from '../../../src/domain/errors';
import { indexOf } from '../../support/fixtures';
import { describeRerankerContract } from './contract';

const index = indexOf({
  twinA: [1, 0.1, 0],
  twinB: [1, 0.11, 0],
  other: [0.6, -0.8, 0],
});
const query = Float32Array.from([1, 0, 0]);
const request = { query, candidates: index.search(query, 3), index, limit: 3 };
const ids = (lambda: number) => new MmrReranker(lambda).rerank(request).map((entry) => entry.id);
const lambdas = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

describe('MmrReranker', () => {
  it('matches cosine ranking when lambda is 1', () => {
    const baseline = new IdentityReranker().rerank(request);

    expect(new MmrReranker(1).rerank(request)).toEqual(baseline);
  });

  it.each(lambdas)('keeps the baseline top result at lambda %f', (lambda) => {
    expect(ids(lambda)[0]).toBe('twinA');
  });

  it('puts a distinct verse before the second near duplicate', () => {
    expect(ids(1)).toEqual(['twinA', 'twinB', 'other']);
    expect(ids(0.5)).toEqual(['twinA', 'other', 'twinB']);
  });

  it('breaks exact ties by id', () => {
    const tied = indexOf({ b: [1, 0], a: [1, 0] });
    const unit = Float32Array.from([1, 0]);

    const ranked = new MmrReranker(0.5).rerank({
      query: unit,
      candidates: tied.search(unit, 2),
      index: tied,
      limit: 2,
    });

    expect(ranked.map((entry) => entry.id)).toEqual(['a', 'b']);
  });

  it.each([-0.1, 1.1, Number.NaN])('rejects lambda %f', (lambda) => {
    expect(() => new MmrReranker(lambda)).toThrow(InvalidConfigError);
  });
});

describeRerankerContract('MmrReranker with lambda 0', () => new MmrReranker(0));
describeRerankerContract('MmrReranker with lambda 0.7', () => new MmrReranker(0.7));
