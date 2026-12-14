import type { QueryMetric } from './metric';

export const topicCoverage: QueryMetric = {
  scope: 'query',
  name: 'topic coverage@5 (compound)',
  direction: 'higher-is-better',
  appliesTo: (evalCase) => evalCase.kind === 'compound',
  compute: ({ verses, evalCase }) => {
    const covered = evalCase.topics.filter((topic) =>
      verses.some((verse) => verse.topics.includes(topic)),
    );
    return covered.length / evalCase.topics.length;
  },
};
