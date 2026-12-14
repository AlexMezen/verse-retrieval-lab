import type { EvaluationSet } from '../../src/core/evaluation/evaluator';
import { metricRegistry } from '../../src/core/metrics/metric-registry';
import { corpusOf, indexOf } from './fixtures';

export const config = { candidatePoolSize: 3, resultSize: 2, lambda: 0.5, minRelevance: -1 };

export const index = indexOf({ x: [1, 0.1, 0], y: [1, 0.11, 0], z: [0.6, -0.8, 0] });

export const set: EvaluationSet = {
  cases: [{ id: 'q1', query: 'first', topics: ['peace'], kind: 'single', style: 'direct' }],
  queryVectors: new Map([['q1', Float32Array.from([1, 0, 0])]]),
  corpus: corpusOf('x', 'y', 'z'),
  metrics: metricRegistry,
};
