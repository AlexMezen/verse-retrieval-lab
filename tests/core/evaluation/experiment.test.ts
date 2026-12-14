import { describe, expect, it } from 'vitest';
import { runExperiment } from '../../../src/core/evaluation/experiment';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { MmrReranker } from '../../../src/core/rerank/mmr-reranker';
import { config, index, set } from '../../support/evaluation';

describe('runExperiment', () => {
  it('runs each strategy over the same cases in order', () => {
    const [cosine, mmr] = runExperiment(
      [
        { label: 'cosine', reranker: new IdentityReranker(), index, config },
        { label: 'mmr', reranker: new MmrReranker(0.5), index, config },
      ],
      set,
    );

    expect([cosine?.label, mmr?.label]).toEqual(['cosine', 'mmr']);
    expect(mmr?.mostReturned.map((entry) => entry.id)).toEqual(['x', 'z']);
  });
});
