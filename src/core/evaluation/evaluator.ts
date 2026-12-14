import { InvalidDataError } from '../../domain/errors';
import type { CorpusRepository, VectorIndex } from '../../domain/ports';
import { rankByCount, topOnes } from '../metrics/frequencies';
import type { RegisteredMetric } from '../metrics/metric';
import type { VectorPipeline } from '../retrieval/pipeline';
import type { EvalCase } from './eval-case';

export interface VerseCount {
  readonly id: string;
  readonly reference: string;
  readonly count: number;
}

export interface StrategyReport {
  readonly label: string;
  readonly metrics: Readonly<Record<string, number>>;
  readonly mostReturned: readonly VerseCount[];
  readonly mostFrequentTopOne: readonly VerseCount[];
}

export interface EvaluationSet {
  readonly cases: readonly EvalCase[];
  readonly queryVectors: ReadonlyMap<string, Float32Array>;
  readonly corpus: CorpusRepository;
  readonly metrics: readonly RegisteredMetric[];
}

export interface EvaluationSubject {
  readonly label: string;
  readonly pipeline: VectorPipeline;
  readonly index: VectorIndex;
}

export const roundMetric = (value: number): number => Math.round(value * 10_000) / 10_000;

const mean = (values: readonly number[]): number =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

export function evaluate(
  { label, pipeline, index }: EvaluationSubject,
  { cases, queryVectors, corpus, metrics }: EvaluationSet,
): StrategyReport {
  const runs = cases.map((evalCase) => {
    const vector = queryVectors.get(evalCase.id);
    if (!vector) {
      throw new InvalidDataError(`No stored vector for eval case ${evalCase.id}`);
    }
    const result = pipeline.runWithVector(evalCase.query, vector);
    const verses = result.kind === 'matches' ? result.items.map((item) => item.verse) : [];
    return { evalCase, verses };
  });
  const lists = runs.map((run) => run.verses.map((verse) => verse.id));
  const value = (metric: RegisteredMetric): number =>
    metric.scope === 'corpus'
      ? metric.compute({ lists, corpusSize: corpus.all().length })
      : mean(
          runs
            .filter((run) => metric.appliesTo(run.evalCase))
            .map((run) => metric.compute({ ...run, index })),
        );
  const counts = (ids: readonly string[]): readonly VerseCount[] =>
    rankByCount(ids).map(({ id, score }) => ({
      id,
      reference: corpus.byId(id).reference,
      count: score,
    }));
  return {
    label,
    metrics: Object.fromEntries(metrics.map((metric) => [metric.name, roundMetric(value(metric))])),
    mostReturned: counts(lists.flat()),
    mostFrequentTopOne: counts(topOnes(lists)),
  };
}
