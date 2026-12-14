import { env } from '@huggingface/transformers';
import { loadTransformersEmbedder } from '../../src/adapters/transformers-embedder';
import { embeddingModel } from '../../src/config/defaults';
import type { Embedder } from '../../src/domain/ports';
import { projectPath } from './files';

export const libraryVersion = env.version;

export async function loadNodeEmbedder(): Promise<Embedder> {
  env.cacheDir = projectPath('.cache/models');
  return loadTransformersEmbedder(embeddingModel);
}
