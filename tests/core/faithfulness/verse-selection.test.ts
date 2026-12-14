import { describe, expect, it } from 'vitest';
import { hydrate } from '../../../src/core/faithfulness/verse-hydrator';
import { validateSelection } from '../../../src/core/faithfulness/verse-selection';
import type { VerseSelector } from '../../../src/domain/ports';
import { corpusOf } from '../../support/fixtures';

const corpus = corpusOf('John.14.27', 'Isa.41.10');

const inventingSelector: VerseSelector = {
  select: () => Promise.resolve(['Hez.3.16', 'Isa.41.10', 'Isa.41.10']),
};

describe('validateSelection', () => {
  it('never lets an invented id reach the output', async () => {
    const chosen = await inventingSelector.select('I am afraid', corpus.all());

    const { accepted, rejected } = validateSelection(chosen, corpus);
    const shown = hydrate(
      accepted.map((id) => ({ id, relevance: 0, redundancy: 0 })),
      corpus,
    );

    expect(shown.map((item) => item.verse.id)).toEqual(['Isa.41.10']);
    expect(rejected).toEqual(['Hez.3.16']);
  });
});
