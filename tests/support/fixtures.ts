import { StaticCorpus } from '../../src/adapters/static-corpus';
import { BruteForceVectorIndex } from '../../src/core/vector/vector-index';
import type { Verse } from '../../src/domain/types';

export const verse = (id: string, topics: readonly string[] = ['peace']): Verse => ({
  id,
  osis: id,
  reference: id,
  topics,
  text: { bsb: `Text of ${id}` },
});

export const corpusOf = (...ids: readonly string[]): StaticCorpus =>
  new StaticCorpus(ids.map((id) => verse(id)));

export const indexOf = (
  entries: Readonly<Record<string, readonly number[]>>,
): BruteForceVectorIndex =>
  new BruteForceVectorIndex(
    new Map(Object.entries(entries).map(([id, values]) => [id, Float32Array.from(values)])),
  );
