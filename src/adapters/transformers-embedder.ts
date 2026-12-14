import { pipeline, type ProgressCallback } from '@huggingface/transformers';
import type { EmbeddingModel } from '../config/defaults';
import { ModelMismatchError } from '../domain/errors';
import type { Embedder } from '../domain/ports';

export type FeatureExtractor = (
  text: string,
  options: { pooling: 'mean'; normalize: true },
) => Promise<{ readonly data: unknown }>;

export class TransformersEmbedder implements Embedder {
  constructor(
    readonly modelId: string,
    readonly dimension: number,
    private readonly extract: FeatureExtractor,
  ) {}

  async embed(texts: readonly string[]): Promise<readonly Float32Array[]> {
    const vectors: Float32Array[] = [];
    for (const text of texts) {
      const { data } = await this.extract(text, { pooling: 'mean', normalize: true });
      if (!(data instanceof Float32Array) || data.length !== this.dimension) {
        throw new ModelMismatchError(`${this.modelId} did not return ${this.dimension} floats`);
      }
      vectors.push(new Float32Array(data));
    }
    return vectors;
  }
}

export async function loadTransformersEmbedder(
  model: EmbeddingModel,
  onProgress?: ProgressCallback,
): Promise<TransformersEmbedder> {
  const extractor = await pipeline('feature-extraction', model.modelId, {
    revision: model.revision,
    dtype: model.dtype,
    ...(onProgress ? { progress_callback: onProgress } : {}),
  });
  return new TransformersEmbedder(model.modelId, model.dimension, (text, options) =>
    extractor(text, options),
  );
}
