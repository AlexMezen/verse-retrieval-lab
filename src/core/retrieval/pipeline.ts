import type { RetrievalConfig } from '../../config/schema';
import type { CorpusRepository, Embedder, VectorIndex } from '../../domain/ports';
import type { RetrievalResult } from '../../domain/types';
import { hydrate } from '../faithfulness/verse-hydrator';
import type { Reranker } from '../rerank/reranker';

export interface PipelineDependencies {
  readonly embedder: Embedder;
  readonly index: VectorIndex;
  readonly corpus: CorpusRepository;
  readonly reranker: Reranker;
  readonly config: RetrievalConfig;
}

export class RetrievalPipeline {
  constructor(private readonly dependencies: PipelineDependencies) {}

  async run(query: string): Promise<RetrievalResult> {
    const [vector] = await this.dependencies.embedder.embed([query]);
    return this.runWithVector(
      query,
      vector ?? new Float32Array(this.dependencies.embedder.dimension),
    );
  }

  runWithVector(query: string, vector: Float32Array): RetrievalResult {
    const { index, corpus, reranker, config } = this.dependencies;
    const candidates = index.search(vector, config.candidatePoolSize);
    const ranked = reranker.rerank({
      query: vector,
      candidates,
      index,
      limit: config.resultSize,
    });
    return { kind: 'matches', query, strategy: reranker.name, items: hydrate(ranked, corpus) };
  }
}
