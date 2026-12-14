import { describe, expect, it } from 'vitest';
import { assertFaithful } from '../../../src/core/faithfulness/faithfulness-guard';
import { hydrate } from '../../../src/core/faithfulness/verse-hydrator';
import { UnfaithfulTextError, UnknownVerseError } from '../../../src/domain/errors';
import { corpusOf, verse } from '../../support/fixtures';

const corpus = corpusOf('a');
const items = hydrate([{ id: 'a', relevance: 1, redundancy: 0 }], corpus);
const item = (id: string, text: string) => ({
  verse: { ...verse(id), text: { bsb: text } },
  relevance: 1,
  redundancy: 0,
  rank: 1,
});

describe('assertFaithful', () => {
  it('accepts text that came from the corpus', () => {
    expect(() => {
      assertFaithful(items, corpus, 'bsb');
    }).not.toThrow();
  });

  it('rejects text that differs by one character', () => {
    expect(() => {
      assertFaithful([item('a', 'Text of a.')], corpus, 'bsb');
    }).toThrow(UnfaithfulTextError);
  });

  it('rejects a verse the corpus does not have', () => {
    expect(() => {
      assertFaithful([item('made-up', 'x')], corpus, 'bsb');
    }).toThrow(UnknownVerseError);
  });
});
