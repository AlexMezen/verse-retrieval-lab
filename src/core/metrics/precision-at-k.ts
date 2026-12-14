import { isAccepted, type QueryMetric } from './metric';

export const precisionAtK: QueryMetric = {
  scope: 'query',
  name: 'precision@5',
  direction: 'higher-is-better',
  appliesTo: () => true,
  compute: ({ verses, evalCase }) =>
    verses.length === 0
      ? 0
      : verses.filter((verse) => isAccepted(verse, evalCase)).length / verses.length,
};
