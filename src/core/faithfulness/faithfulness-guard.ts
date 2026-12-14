import { UnfaithfulTextError } from '../../domain/errors';
import type { CorpusRepository } from '../../domain/ports';
import type { RankedVerse, TranslationId } from '../../domain/types';

export function assertFaithful(
  items: readonly RankedVerse[],
  corpus: CorpusRepository,
  translation: TranslationId,
): void {
  for (const { verse } of items) {
    if (verse.text[translation] !== corpus.byId(verse.id).text[translation]) {
      throw new UnfaithfulTextError(verse.id);
    }
  }
}
