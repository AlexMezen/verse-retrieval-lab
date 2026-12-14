import { ModelMismatchError } from '../../src/domain/errors';
import type { Embedder } from '../../src/domain/ports';
import type { EmbedRequest, WorkerResponse } from './protocol';

export interface EmbeddingChannel {
  send(request: EmbedRequest): void;
  listen(onResponse: (response: WorkerResponse) => void, onCrash: () => void): void;
  close(): void;
}

interface Pending {
  resolve(vectors: readonly Float32Array[]): void;
  reject(reason: Error): void;
}

export class WorkerEmbedder implements Embedder {
  private readonly pending = new Map<number, Pending>();
  private nextId = 0;

  constructor(
    readonly modelId: string,
    readonly dimension: number,
    private readonly channel: EmbeddingChannel,
    private readonly onProgress: (loaded: number, total: number) => void,
  ) {
    channel.listen(
      (response) => {
        this.receive(response);
      },
      () => {
        this.failAll(new Error('The embedding worker stopped'));
      },
    );
  }

  embed(texts: readonly string[]): Promise<readonly Float32Array[]> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.channel.send({ id, texts });
    });
  }

  close(): void {
    this.channel.close();
    this.failAll(new Error('The embedding worker was closed'));
  }

  private receive(response: WorkerResponse): void {
    if (response.type === 'progress') {
      this.onProgress(response.loaded, response.total);
      return;
    }
    const waiting = this.pending.get(response.id);
    this.pending.delete(response.id);
    if (response.type === 'failure') {
      waiting?.reject(new Error(response.message));
    } else if (response.modelId !== this.modelId || response.dimension !== this.dimension) {
      waiting?.reject(
        new ModelMismatchError(
          `The loaded model ${response.modelId} (${response.dimension}) does not match the stored vectors`,
        ),
      );
    } else {
      waiting?.resolve(response.vectors);
    }
  }

  private failAll(reason: Error): void {
    for (const waiting of this.pending.values()) {
      waiting.reject(reason);
    }
    this.pending.clear();
  }
}
