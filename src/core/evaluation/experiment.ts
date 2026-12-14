import type { RetrievalConfig } from '../../config/schema';
import type { VectorIndex } from '../../domain/ports';
import type { Reranker } from '../rerank/reranker';
import { createVectorPipeline } from '../retrieval/pipeline-factory';
import { evaluate, type EvaluationSet, type StrategyReport } from './evaluator';

export interface Strategy {
  readonly label: string;
  readonly reranker: Reranker;
  readonly index: VectorIndex;
  readonly config: RetrievalConfig;
}

export function runExperiment(
  strategies: readonly Strategy[],
  set: EvaluationSet,
): readonly StrategyReport[] {
  return strategies.map(({ label, reranker, index, config }) =>
    evaluate(
      {
        label,
        index,
        pipeline: createVectorPipeline({ index, corpus: set.corpus, reranker, config }),
      },
      set,
    ),
  );
}
