import type { CorpusMetric } from './metric';

export const distinctVerseRatio: CorpusMetric = {
  scope: 'corpus',
  name: 'distinct verse ratio@5',
  direction: 'higher-is-better',
  compute: ({ lists }) => {
    const slots = lists.flat();
    return slots.length === 0 ? 0 : new Set(slots).size / slots.length;
  },
};
