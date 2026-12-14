import { describe, expect, it } from 'vitest';
import { FakeEmbedder } from '../../src/adapters/fake-embedder';
import { cosine } from '../../src/core/vector/similarity';

describe('FakeEmbedder', () => {
  it('is deterministic and ranks shared words higher', async () => {
    const [query, close, far] = await new FakeEmbedder().embed([
      'fear not',
      'Fear not, I am here',
      'bread and wine',
    ]);
    const [again] = await new FakeEmbedder().embed(['fear not']);
    if (!query || !close || !far) {
      throw new Error('expected three vectors');
    }

    expect(again).toEqual(query);
    expect(cosine(query, close)).toBeGreaterThan(cosine(query, far));
  });
});
