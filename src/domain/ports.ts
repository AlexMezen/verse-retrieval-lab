import type { Scored, Verse } from './types';

export interface CorpusRepository {
  all(): readonly Verse[];
  byId(id: string): Verse;
}

export interface Embedder {
  readonly modelId: string;
  readonly dimension: number;
  embed(texts: readonly string[]): Promise<readonly Float32Array[]>;
}

export interface VectorIndex {
  readonly size: number;
  search(query: Float32Array, limit: number): readonly Scored[];
  vectorOf(id: string): Float32Array;
}

export interface VerseSelector {
  select(query: string, candidates: readonly Verse[]): Promise<readonly string[]>;
}
