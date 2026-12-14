import { describe, expect, it, vi } from 'vitest';
import {
  loadTransformersEmbedder,
  TransformersEmbedder,
} from '../../src/adapters/transformers-embedder';
import { embeddingModel } from '../../src/config/defaults';
import { ModelMismatchError } from '../../src/domain/errors';

const { pipelineSpy } = vi.hoisted(() => ({ pipelineSpy: vi.fn() }));

vi.mock('@huggingface/transformers', () => ({ pipeline: pipelineSpy }));

describe('TransformersEmbedder', () => {
  it('asks for mean pooled, normalized vectors one text at a time', async () => {
    const extract = vi.fn(() => Promise.resolve({ data: Float32Array.from([1, 0]) }));

    const vectors = await new TransformersEmbedder('m', 2, extract).embed(['a', 'b']);

    expect(vectors).toHaveLength(2);
    expect(extract).toHaveBeenNthCalledWith(2, 'b', { pooling: 'mean', normalize: true });
  });

  it('rejects output with the wrong dimension', async () => {
    const extract = () => Promise.resolve({ data: Float32Array.from([1]) });

    await expect(new TransformersEmbedder('m', 2, extract).embed(['a'])).rejects.toThrow(
      ModelMismatchError,
    );
  });

  it('loads the pinned revision and dtype', async () => {
    pipelineSpy.mockResolvedValue(vi.fn());

    const embedder = await loadTransformersEmbedder(embeddingModel);

    expect(embedder.modelId).toBe(embeddingModel.modelId);
    expect(pipelineSpy).toHaveBeenCalledWith('feature-extraction', embeddingModel.modelId, {
      revision: embeddingModel.revision,
      dtype: 'q8',
    });
  });
});
