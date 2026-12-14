import { describe, expect, it } from 'vitest';
import { createReranker, strategyNames } from '../../../src/core/rerank/create-reranker';

describe('createReranker', () => {
  it.each(strategyNames)('builds the %s strategy', (strategy) => {
    expect(createReranker(strategy, 0.7).name).toBe(strategy);
  });
});
