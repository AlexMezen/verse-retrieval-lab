import type { Verse } from './types';

export interface CorpusRepository {
  all(): readonly Verse[];
  byId(id: string): Verse;
}
