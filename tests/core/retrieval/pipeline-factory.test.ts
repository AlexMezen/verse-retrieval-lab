import { describe, expect, it } from 'vitest';
import { FakeEmbedder } from '../../../src/adapters/fake-embedder';
import { IdentityReranker } from '../../../src/core/rerank/identity-reranker';
import { createPipeline } from '../../../src/core/retrieval/pipeline-factory';
import { InvalidConfigError } from '../../../src/domain/errors';
import { corpusOf, indexOf } from '../../support/fixtures';

const build = (size: { candidatePoolSize: number; resultSize: number; lambda: number }) => () =>
  createPipeline({
    embedder: new FakeEmbedder(),
    index: indexOf({ a: [1] }),
    corpus: corpusOf('a'),
    reranker: new IdentityReranker(),
    config: { ...size, minRelevance: 0 },
  });

describe('createPipeline', () => {
  it('accepts a valid config', () => {
    expect(build({ candidatePoolSize: 30, resultSize: 5, lambda: 0 })).not.toThrow();
  });

  it.each([
    ['lambda above 1', { candidatePoolSize: 30, resultSize: 5, lambda: 1.1 }],
    ['lambda below 0', { candidatePoolSize: 30, resultSize: 5, lambda: -0.1 }],
    ['more results than candidates', { candidatePoolSize: 4, resultSize: 5, lambda: 0.5 }],
  ])('rejects %s', (_, config) => {
    expect(build(config)).toThrow(InvalidConfigError);
  });
});
