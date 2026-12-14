import type { CorpusRepository } from '../../domain/ports';
import type { RankedCandidate, RankedVerse } from '../../domain/types';

export function hydrate(
  candidates: readonly RankedCandidate[],
  corpus: CorpusRepository,
): readonly RankedVerse[] {
  return candidates.map(({ id, relevance, redundancy }, position) => ({
    verse: corpus.byId(id),
    relevance,
    redundancy,
    rank: position + 1,
  }));
}
