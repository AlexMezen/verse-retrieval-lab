import type { RetrievalConfig } from '../../config/schema';
import type { VectorIndex } from '../../domain/ports';
import { intraListSimilarity } from '../metrics/intra-list-similarity';
import { precisionAtK } from '../metrics/precision-at-k';
import { IdentityReranker } from '../rerank/identity-reranker';
import { MmrReranker } from '../rerank/mmr-reranker';
import type { EvaluationSet } from './evaluator';
import { runExperiment } from './experiment';

export const sweepLambdas = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;

export interface SweepPoint {
  readonly lambda: number;
  readonly metrics: Readonly<Record<string, number>>;
}

export interface Recommendation {
  readonly lambda: number | null;
  readonly tolerance: number;
  readonly baselinePrecision: number;
  readonly line: string;
}

export interface Sweep {
  readonly points: readonly SweepPoint[];
  readonly recommendation: Recommendation;
}

const read = (metrics: Readonly<Record<string, number>>, name: string): number =>
  metrics[name] ?? 0;

export function recommend(
  points: readonly SweepPoint[],
  baseline: Readonly<Record<string, number>>,
  tolerance: number,
): Recommendation {
  const baselinePrecision = read(baseline, precisionAtK.name);
  const baselineSimilarity = read(baseline, intraListSimilarity.name);
  const similarity = (point: SweepPoint): number => read(point.metrics, intraListSimilarity.name);
  const [best] = points
    .filter(
      (point) =>
        read(point.metrics, precisionAtK.name) >= baselinePrecision - tolerance - 1e-9 &&
        similarity(point) < baselineSimilarity,
    )
    .sort((a, b) => similarity(a) - similarity(b) || b.lambda - a.lambda);
  const budget = `precision@5 within ${tolerance} of the cosine baseline (${baselinePrecision})`;
  if (!best) {
    return {
      lambda: null,
      tolerance,
      baselinePrecision,
      line: `No lambda in the sweep lowers intra-list similarity while keeping ${budget}.`,
    };
  }
  return {
    lambda: best.lambda,
    tolerance,
    baselinePrecision,
    line:
      `Recommended lambda ${best.lambda}: intra-list similarity ${similarity(best)} ` +
      `against ${baselineSimilarity} for cosine, precision@5 ${read(best.metrics, precisionAtK.name)}, ` +
      `keeping ${budget}.`,
  };
}

export function runSweep(
  set: EvaluationSet,
  index: VectorIndex,
  config: RetrievalConfig,
  tolerance: number,
): Sweep {
  const [baseline, ...reports] = runExperiment(
    [
      { label: 'cosine', reranker: new IdentityReranker(), index, config },
      ...sweepLambdas.map((lambda) => ({
        label: String(lambda),
        reranker: new MmrReranker(lambda),
        index,
        config: { ...config, lambda },
      })),
    ],
    set,
  );
  const points = sweepLambdas.map((lambda, position) => ({
    lambda,
    metrics: reports[position]?.metrics ?? {},
  }));
  return { points, recommendation: recommend(points, baseline?.metrics ?? {}, tolerance) };
}
