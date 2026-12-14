import { UnknownVerseError } from '../../domain/errors';
import type { VectorIndex } from '../../domain/ports';
import type { Scored } from '../../domain/types';
import { byScoreThenId } from '../ordering';
import { dot, normalize } from './similarity';

export class BruteForceVectorIndex implements VectorIndex {
  private readonly vectors: ReadonlyMap<string, Float32Array>;

  constructor(vectors: ReadonlyMap<string, Float32Array>) {
    this.vectors = new Map([...vectors].map(([id, vector]) => [id, normalize(vector)]));
  }

  get size(): number {
    return this.vectors.size;
  }

  search(query: Float32Array, limit: number): readonly Scored[] {
    const unit = normalize(query);
    return [...this.vectors]
      .map(([id, vector]) => ({ id, score: dot(unit, vector) }))
      .sort(byScoreThenId)
      .slice(0, limit);
  }

  vectorOf(id: string): Float32Array {
    const vector = this.vectors.get(id);
    if (!vector) {
      throw new UnknownVerseError(id);
    }
    return vector;
  }
}
