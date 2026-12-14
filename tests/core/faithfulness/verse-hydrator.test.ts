import { describe, expect, it } from 'vitest';
import { hydrate } from '../../../src/core/faithfulness/verse-hydrator';
import { UnknownVerseError } from '../../../src/domain/errors';
import { corpusOf } from '../../support/fixtures';

const candidate = (id: string) => ({ id, relevance: 0.5, redundancy: 0 });

describe('hydrate', () => {
  it('takes verse objects from the corpus and numbers them', () => {
    const items = hydrate([candidate('b'), candidate('a')], corpusOf('a', 'b'));

    expect(items.map((item) => [item.rank, item.verse.text.bsb])).toEqual([
      [1, 'Text of b'],
      [2, 'Text of a'],
    ]);
  });

  it('refuses an id that is not in the corpus', () => {
    expect(() => hydrate([candidate('made-up')], corpusOf('a'))).toThrow(UnknownVerseError);
  });
});
