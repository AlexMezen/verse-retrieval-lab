import type { Verse } from './types';

export interface CorpusRepository {
  all(): readonly Verse[];
  byId(id: string): Verse;
}

export interface Embedder {
  readonly modelId: string;
  readonly dimension: number;
  embed(texts: readonly string[]): Promise<readonly Float32Array[]>;
}
