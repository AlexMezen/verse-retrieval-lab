import { isAccepted, type QueryMetric } from './metric';

export const hitAtK: QueryMetric = {
  scope: 'query',
  name: 'hit@5',
  direction: 'higher-is-better',
  appliesTo: () => true,
  compute: ({ verses, evalCase }) => (verses.some((verse) => isAccepted(verse, evalCase)) ? 1 : 0),
};
