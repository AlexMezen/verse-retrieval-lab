import type { RetrievalConfig } from '../../config/schema';
import type { CorpusRepository, Embedder, VectorIndex } from '../../domain/ports';
import { type RetrievalResult, translationIds } from '../../domain/types';
import { assertFaithful } from '../faithfulness/faithfulness-guard';
import { hydrate } from '../faithfulness/verse-hydrator';
import type { Reranker } from '../rerank/reranker';

export interface RankingDependencies {
  readonly index: VectorIndex;
  readonly corpus: CorpusRepository;
  readonly reranker: Reranker;
  readonly config: RetrievalConfig;
}

export interface PipelineDependencies extends RankingDependencies {
  readonly embedder: Embedder;
}

export class VectorPipeline {
  constructor(private readonly ranking: RankingDependencies) {}

  runWithVector(query: string, vector: Float32Array): RetrievalResult {
    const { index, corpus, reranker, config } = this.ranking;
    const candidates = index.search(vector, config.candidatePoolSize);
    const bestRelevance = candidates[0]?.score ?? 0;
    if (bestRelevance < config.minRelevance) {
      return { kind: 'no-confident-match', query, strategy: reranker.name, bestRelevance };
    }
    const ranked = reranker.rerank({
      query: vector,
      candidates,
      index,
      limit: config.resultSize,
    });
    const result = {
      kind: 'matches',
      query,
      strategy: reranker.name,
      items: hydrate(ranked, corpus),
    } as const;
    for (const translation of translationIds) {
      assertFaithful(result.items, corpus, translation);
    }
    return result;
  }
}

export class RetrievalPipeline extends VectorPipeline {
  private readonly embedder: Embedder;

  constructor(dependencies: PipelineDependencies) {
    super(dependencies);
    this.embedder = dependencies.embedder;
  }

  async run(query: string): Promise<RetrievalResult> {
    const [vector] = await this.embedder.embed([query]);
    return this.runWithVector(query, vector ?? new Float32Array(this.embedder.dimension));
  }
}
