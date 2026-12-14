import type { RetrievalResult, TranslationId } from '../../src/domain/types';

export interface Query {
  readonly text: string;
  readonly vector: Float32Array;
}

export interface AppState {
  readonly query: Query;
  readonly lambda: number;
  readonly translation: TranslationId;
}

const idsOf = (result: RetrievalResult): ReadonlySet<string> =>
  new Set(result.kind === 'matches' ? result.items.map((item) => item.verse.id) : []);

export function exclusiveIds(own: RetrievalResult, other: RetrievalResult): ReadonlySet<string> {
  const others = idsOf(other);
  return new Set([...idsOf(own)].filter((id) => !others.has(id)));
}
