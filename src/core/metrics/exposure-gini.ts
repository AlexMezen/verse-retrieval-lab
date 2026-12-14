import { countOccurrences } from './frequencies';
import type { CorpusMetric } from './metric';

export const exposureGini: CorpusMetric = {
  scope: 'corpus',
  name: 'exposure Gini',
  direction: 'lower-is-better',
  compute: ({ lists, corpusSize }) => {
    const shown = [...countOccurrences(lists.flat()).values()];
    const neverShown = new Array<number>(Math.max(0, corpusSize - shown.length)).fill(0);
    const exposure = [...neverShown, ...shown].sort((a, b) => a - b);
    const total = exposure.reduce((sum, value) => sum + value, 0);
    if (total === 0) {
      return 0;
    }
    const weighted = exposure.reduce((sum, value, rank) => sum + (rank + 1) * value, 0);
    return (2 * weighted) / (exposure.length * total) - (exposure.length + 1) / exposure.length;
  },
};
