import { describe, expect, it } from 'vitest';
import { evaluate, roundMetric } from '../../../src/core/evaluation/evaluator';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { createVectorPipeline } from '../../../src/core/retrieval/pipeline-factory';
import { InvalidDataError } from '../../../src/domain/errors';
import { config, index, set } from '../../support/evaluation';

const subject = {
  label: 'cosine',
  index,
  pipeline: createVectorPipeline({
    index,
    config,
    corpus: set.corpus,
    reranker: new IdentityReranker(),
  }),
};

describe('evaluate', () => {
  it('reports every registered metric and the returned verses', () => {
    const report = evaluate(subject, set);

    expect(Object.keys(report.metrics)).toEqual(set.metrics.map((metric) => metric.name));
    expect(report.metrics['precision@5']).toBe(1);
    expect(report.metrics['top-1 concentration']).toBe(1);
    expect(report.mostReturned).toEqual([
      { id: 'x', reference: 'x', count: 1 },
      { id: 'y', reference: 'y', count: 1 },
    ]);
    expect(report.mostFrequentTopOne).toEqual([{ id: 'x', reference: 'x', count: 1 }]);
  });

  it('reports 0 for a metric that applies to no case', () => {
    expect(evaluate(subject, set).metrics['topic coverage@5 (compound)']).toBe(0);
  });

  it('fails when a case has no stored vector', () => {
    expect(() => evaluate(subject, { ...set, queryVectors: new Map() })).toThrow(InvalidDataError);
  });

  it('rounds to four decimals', () => {
    expect(roundMetric(1 / 3)).toBe(0.3333);
  });
});
