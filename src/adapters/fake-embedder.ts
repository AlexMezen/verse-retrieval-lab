import { normalize } from '../core/vector/similarity';
import type { Embedder } from '../domain/ports';

export class FakeEmbedder implements Embedder {
  readonly modelId = 'fake-bag-of-words';

  constructor(readonly dimension = 64) {}

  embed(texts: readonly string[]): Promise<readonly Float32Array[]> {
    return Promise.resolve(texts.map((text) => this.vectorFor(text)));
  }

  private vectorFor(text: string): Float32Array {
    const vector = new Float32Array(this.dimension);
    for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
      const slot = Array.from(word).reduce(
        (hash, letter) => (hash * 31 + letter.charCodeAt(0)) % this.dimension,
        7,
      );
      vector[slot] = (vector[slot] ?? 0) + 1;
    }
    return normalize(vector);
  }
}
