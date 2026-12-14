import type { CorpusRepository } from '../../domain/ports';

export interface ValidatedSelection {
  readonly accepted: readonly string[];
  readonly rejected: readonly string[];
}

export function validateSelection(
  ids: readonly string[],
  corpus: CorpusRepository,
): ValidatedSelection {
  const known = new Set(corpus.all().map((verse) => verse.id));
  const unique = [...new Set(ids)];
  return {
    accepted: unique.filter((id) => known.has(id)),
    rejected: unique.filter((id) => !known.has(id)),
  };
}
