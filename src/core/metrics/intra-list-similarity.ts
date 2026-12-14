import { dot } from '../vector/similarity';
import type { QueryMetric } from './metric';

export const intraListSimilarity: QueryMetric = {
  scope: 'query',
  name: 'intra-list similarity@5',
  direction: 'lower-is-better',
  appliesTo: () => true,
  compute: ({ verses, index }) => {
    const vectors = verses.map((verse) => index.vectorOf(verse.id));
    const similarities = vectors.flatMap((vector, position) =>
      vectors.slice(position + 1).map((other) => dot(vector, other)),
    );
    return similarities.length === 0
      ? 0
      : similarities.reduce((sum, value) => sum + value, 0) / similarities.length;
  },
};
