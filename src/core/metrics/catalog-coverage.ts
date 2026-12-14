import type { CorpusMetric } from './metric';

export const catalogCoverage: CorpusMetric = {
  scope: 'corpus',
  name: 'catalog coverage@5',
  direction: 'higher-is-better',
  compute: ({ lists, corpusSize }) =>
    corpusSize === 0 ? 0 : new Set(lists.flat()).size / corpusSize,
};
