import { describe, expect, it } from 'vitest';
import { FakeEmbedder } from '../../../src/adapters/fake-embedder';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { createPipeline } from '../../../src/core/retrieval/pipeline-factory';
import { BruteForceVectorIndex } from '../../../src/core/vector/vector-index';
import { corpusOf } from '../../support/fixtures';

const documents = { fear: 'do not fear', bread: 'daily bread', peace: 'peace be with you' };

async function buildPipeline() {
  const embedder = new FakeEmbedder();
  const vectors = await embedder.embed(Object.values(documents));
  const index = new BruteForceVectorIndex(
    new Map(Object.keys(documents).map((id, row) => [id, vectors[row] ?? new Float32Array()])),
  );
  return createPipeline({
    embedder,
    index,
    corpus: corpusOf(...Object.keys(documents)),
    reranker: new IdentityReranker(),
    config: { candidatePoolSize: 3, resultSize: 2, lambda: 0.7, minRelevance: 0.1 },
  });
}

describe('RetrievalPipeline', () => {
  it('returns hydrated verses for a query', async () => {
    const result = await (await buildPipeline()).run('I fear');

    if (result.kind !== 'matches') {
      throw new Error('expected matches');
    }
    expect(result.strategy).toBe('cosine');
    expect(result.items).toHaveLength(2);
    expect(result.items[0]?.verse.id).toBe('fear');
  });

  it('returns a typed no-confident-match result below the threshold', async () => {
    const result = await (await buildPipeline()).run('zzz qqq');

    expect(result).toEqual({
      kind: 'no-confident-match',
      query: 'zzz qqq',
      strategy: 'cosine',
      bestRelevance: 0,
    });
  });

  it('gives the same answer for a precomputed vector', async () => {
    const pipeline = await buildPipeline();
    const [vector] = await new FakeEmbedder().embed(['daily bread']);

    const result = pipeline.runWithVector('daily bread', vector ?? new Float32Array(64));

    expect(result).toEqual(await pipeline.run('daily bread'));
  });
});
