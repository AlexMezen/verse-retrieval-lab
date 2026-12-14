import type { VectorIndex } from '../../domain/ports';
import type { RankedCandidate, Scored } from '../../domain/types';
import { byScoreThenId } from '../ordering';
import { dot } from '../vector/similarity';

export interface RerankRequest {
  readonly query: Float32Array;
  readonly candidates: readonly Scored[];
  readonly index: VectorIndex;
  readonly limit: number;
}

export interface Reranker {
  readonly name: string;
  rerank(request: RerankRequest): readonly RankedCandidate[];
}

export function uniqueByRelevance(candidates: readonly Scored[]): readonly Scored[] {
  const seen = new Set<string>();
  return [...candidates]
    .sort(byScoreThenId)
    .filter(({ id }) => !seen.has(id) && seen.add(id).size > 0);
}

export function redundancyAgainst(
  id: string,
  selected: readonly Scored[],
  index: VectorIndex,
): number {
  if (selected.length === 0) {
    return 0;
  }
  const vector = index.vectorOf(id);
  return Math.max(...selected.map((other) => dot(vector, index.vectorOf(other.id))));
}
