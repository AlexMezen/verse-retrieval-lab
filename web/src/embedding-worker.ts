import { env } from '@huggingface/transformers';
import wasmFactoryUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import wasmBinaryUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import { loadTransformersEmbedder } from '../../src/adapters/transformers-embedder';
import { embeddingModel } from '../../src/config/defaults';
import type { Embedder } from '../../src/domain/ports';
import type { EmbedRequest, WorkerResponse } from './protocol';

env.allowLocalModels = false;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.wasmPaths = { mjs: wasmFactoryUrl, wasm: wasmBinaryUrl };
}

const files = new Map<string, { loaded: number; total: number }>();
let embedder: Promise<Embedder> | undefined;

const send = (response: WorkerResponse): void => {
  self.postMessage(response);
};

function load(): Promise<Embedder> {
  return loadTransformersEmbedder(embeddingModel, (info) => {
    if (info.status !== 'progress') {
      return;
    }
    files.set(info.file, { loaded: info.loaded, total: info.total });
    const sum = [...files.values()].reduce(
      (total, file) => ({
        loaded: total.loaded + file.loaded,
        total: total.total + file.total,
      }),
      { loaded: 0, total: 0 },
    );
    send({ type: 'progress', ...sum });
  });
}

async function answer({ id, texts }: EmbedRequest): Promise<void> {
  try {
    embedder ??= load();
    const model = await embedder;
    const vectors = await model.embed(texts);
    send({ type: 'vectors', id, modelId: model.modelId, dimension: model.dimension, vectors });
  } catch (error) {
    embedder = undefined;
    send({ type: 'failure', id, message: error instanceof Error ? error.message : String(error) });
  }
}

self.addEventListener('message', (event: MessageEvent<EmbedRequest>) => {
  void answer(event.data);
});
