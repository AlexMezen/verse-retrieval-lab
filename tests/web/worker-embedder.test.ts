import { describe, expect, it, vi } from 'vitest';
import { ModelMismatchError } from '../../src/domain/errors';
import type { EmbedRequest, WorkerResponse } from '../../web/src/protocol';
import { WorkerEmbedder } from '../../web/src/worker-embedder';

function setup(reply: (request: EmbedRequest) => WorkerResponse | 'crash') {
  let respond: (response: WorkerResponse) => void = () => undefined;
  let crash: () => void = () => undefined;
  const progress = vi.fn();
  const close = vi.fn();
  const embedder = new WorkerEmbedder(
    'm',
    1,
    {
      close,
      listen: (onResponse, onCrash) => {
        respond = onResponse;
        crash = onCrash;
      },
      send: (request) => {
        queueMicrotask(() => {
          respond({ type: 'progress', loaded: 1, total: 2 });
          const response = reply(request);
          if (response === 'crash') {
            crash();
          } else {
            respond(response);
          }
        });
      },
    },
    progress,
  );
  return { embedder, progress, close };
}

const vectors = (id: number, modelId: string): WorkerResponse => ({
  type: 'vectors',
  id,
  modelId,
  dimension: 1,
  vectors: [Float32Array.from([1])],
});

describe('WorkerEmbedder', () => {
  it('resolves with the vectors and forwards progress', async () => {
    const { embedder, progress } = setup(({ id }) => vectors(id, 'm'));

    await expect(embedder.embed(['a'])).resolves.toEqual([Float32Array.from([1])]);
    expect(progress).toHaveBeenCalledWith(1, 2);
  });

  it('rejects vectors from another model', async () => {
    const { embedder } = setup(({ id }) => vectors(id, 'other'));

    await expect(embedder.embed(['a'])).rejects.toThrow(ModelMismatchError);
  });

  it('stops the worker and rejects what is still waiting when closed', async () => {
    const { embedder, close } = setup(({ id }) => vectors(id, 'm'));
    const waiting = embedder.embed(['a']);

    embedder.close();

    await expect(waiting).rejects.toThrow('closed');
    expect(close).toHaveBeenCalledOnce();
  });

  it('rejects when the worker reports a failure or crashes', async () => {
    const failing = setup(({ id }) => ({ type: 'failure', id, message: 'offline' }));
    const crashing = setup(() => 'crash');

    await expect(failing.embedder.embed(['a'])).rejects.toThrow('offline');
    await expect(crashing.embedder.embed(['a'])).rejects.toThrow('stopped');
  });
});
