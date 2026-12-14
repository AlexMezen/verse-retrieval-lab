import { defaultRetrievalConfig } from '../../../src/config/defaults';
import { assertFaithful } from '../../../src/core/faithfulness/faithfulness-guard';
import { createReranker, type StrategyName } from '../../../src/core/rerank/create-reranker';
import { createVectorPipeline } from '../../../src/core/retrieval/pipeline-factory';
import type { CorpusRepository, VectorIndex } from '../../../src/domain/ports';
import type { RetrievalResult } from '../../../src/domain/types';
import { type AppState, exclusiveIds } from '../app-state';
import { required } from './dom';
import { renderColumn } from './results-view';

export function mountComparison(
  corpus: CorpusRepository,
  index: VectorIndex,
): (state: AppState) => void {
  const heading = required('#results-query', HTMLElement);
  const baselineColumn = required('#cosine-results', HTMLElement);
  const mmrColumn = required('#mmr-results', HTMLElement);

  return ({ query, lambda, translation }) => {
    const run = (strategy: StrategyName): RetrievalResult => {
      const result = createVectorPipeline({
        index,
        corpus,
        reranker: createReranker(strategy, lambda),
        config: { ...defaultRetrievalConfig, lambda },
      }).runWithVector(query.text, query.vector);
      if (result.kind === 'matches') {
        assertFaithful(result.items, corpus, translation);
      }
      return result;
    };
    const cosine = run('cosine');
    const mmr = run('mmr');
    heading.textContent = `Results for “${query.text}”`;
    renderColumn(baselineColumn, {
      result: cosine,
      translation,
      exclusive: exclusiveIds(cosine, mmr),
    });
    renderColumn(mmrColumn, { result: mmr, translation, exclusive: exclusiveIds(mmr, cosine) });
  };
}
