import { InvalidConfigError } from '../../domain/errors';
import type { VectorIndex } from '../../domain/ports';
import type { RankedCandidate, Scored } from '../../domain/types';
import {
  redundancyAgainst,
  type Reranker,
  type RerankRequest,
  uniqueByRelevance,
} from './reranker';

export class MmrReranker implements Reranker {
  readonly name = 'mmr';

  constructor(private readonly lambda: number) {
    if (!(lambda >= 0 && lambda <= 1)) {
      throw new InvalidConfigError(`lambda must be between 0 and 1, got ${lambda}`);
    }
  }

  rerank({ candidates, index, limit }: RerankRequest): readonly RankedCandidate[] {
    let remaining = uniqueByRelevance(candidates);
    const selected: Scored[] = [];
    const ranked: RankedCandidate[] = [];
    while (ranked.length < limit) {
      const next = this.pick(remaining, selected, index);
      if (!next) {
        break;
      }
      ranked.push(next);
      selected.push({ id: next.id, score: next.relevance });
      remaining = remaining.filter((candidate) => candidate.id !== next.id);
    }
    return ranked;
  }

  private pick(
    remaining: readonly Scored[],
    selected: readonly Scored[],
    index: VectorIndex,
  ): RankedCandidate | undefined {
    let best: RankedCandidate | undefined;
    let bestValue = -Infinity;
    for (const { id, score } of remaining) {
      const redundancy = redundancyAgainst(id, selected, index);
      const value = this.lambda * score - (1 - this.lambda) * redundancy;
      if (value > bestValue) {
        best = { id, relevance: score, redundancy };
        bestValue = value;
      }
    }
    return best;
  }
}
