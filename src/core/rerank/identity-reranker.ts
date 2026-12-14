import type { RankedCandidate } from '../../domain/types';
import { byScoreThenId } from '../ordering';
import { redundancyAgainst, type Reranker, type RerankRequest } from './reranker';

export class IdentityReranker implements Reranker {
  readonly name = 'cosine';

  rerank({ candidates, index, limit }: RerankRequest): readonly RankedCandidate[] {
    const top = [...candidates].sort(byScoreThenId).slice(0, limit);
    return top.map(({ id, score }, position) => ({
      id,
      relevance: score,
      redundancy: redundancyAgainst(id, top.slice(0, position), index),
    }));
  }
}
