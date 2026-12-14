import { rankByCount, topOnes } from './frequencies';
import type { CorpusMetric } from './metric';

export const topOneConcentration: CorpusMetric = {
  scope: 'corpus',
  name: 'top-1 concentration',
  direction: 'lower-is-better',
  compute: ({ lists }) => {
    const firsts = topOnes(lists);
    return firsts.length === 0 ? 0 : (rankByCount(firsts)[0]?.score ?? 0) / firsts.length;
  },
};
