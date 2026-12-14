import { catalogCoverage } from './catalog-coverage';
import { distinctVerseRatio } from './distinct-verse-ratio';
import { exposureGini } from './exposure-gini';
import { hitAtK } from './hit-at-k';
import { intraListSimilarity } from './intra-list-similarity';
import type { RegisteredMetric } from './metric';
import { precisionAtK } from './precision-at-k';
import { topOneConcentration } from './top-one-concentration';
import { topicCoverage } from './topic-coverage';

export const metricRegistry: readonly RegisteredMetric[] = [
  precisionAtK,
  hitAtK,
  intraListSimilarity,
  distinctVerseRatio,
  catalogCoverage,
  exposureGini,
  topOneConcentration,
  topicCoverage,
];
