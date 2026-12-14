import type { VectorIndex } from '../../domain/ports';
import type { Verse } from '../../domain/types';
import type { EvalCase } from '../evaluation/eval-case';

export interface Metric<TInput> {
  readonly name: string;
  readonly direction: 'higher-is-better' | 'lower-is-better';
  compute(input: TInput): number;
}

export interface QueryMetricInput {
  readonly evalCase: EvalCase;
  readonly verses: readonly Verse[];
  readonly index: VectorIndex;
}

export interface CorpusMetricInput {
  readonly lists: readonly (readonly string[])[];
  readonly corpusSize: number;
}

export interface QueryMetric extends Metric<QueryMetricInput> {
  readonly scope: 'query';
  appliesTo(evalCase: EvalCase): boolean;
}

export interface CorpusMetric extends Metric<CorpusMetricInput> {
  readonly scope: 'corpus';
}

export type RegisteredMetric = QueryMetric | CorpusMetric;

export const isAccepted = (verse: Verse, evalCase: EvalCase): boolean =>
  verse.topics.some((topic) => evalCase.topics.includes(topic));
