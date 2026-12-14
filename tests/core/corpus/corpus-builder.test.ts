import { describe, expect, it } from 'vitest';
import { BibleText } from '../../../src/core/corpus/bible-text';
import { buildCorpus, topicSlug } from '../../../src/core/corpus/corpus-builder';
import { MissingTextError } from '../../../src/domain/errors';

const bible = new BibleText('bsb', [
  { book: 'John', chapter: 14, verse: 27, text: 'Peace I leave with you.' },
  { book: 'Isaiah', chapter: 41, verse: 10, text: 'Do not fear.' },
]);

const meaningRows = [{ reference: 'Isaiah 41:10', meaning: 'Comfort.', takeaway: 'Rest.' }];

describe('buildCorpus', () => {
  it('merges the same passage from several topics and attaches its note', () => {
    const verses = buildCorpus({
      topicRows: [
        { topic: 'Peace', reference: 'John 14:27' },
        { topic: 'Fear', reference: 'Isaiah 41:10' },
        { topic: 'Anxiety', reference: 'Isaiah 41:10' },
      ],
      meaningRows,
      bibles: [bible],
    });

    expect(verses).toEqual([
      {
        id: 'Isa.41.10',
        osis: 'Isa.41.10',
        reference: 'Isaiah 41:10',
        topics: ['anxiety', 'fear'],
        text: { bsb: 'Do not fear.' },
        meaning: { explanation: 'Comfort.', takeaway: 'Rest.' },
      },
      {
        id: 'John.14.27',
        osis: 'John.14.27',
        reference: 'John 14:27',
        topics: ['peace'],
        text: { bsb: 'Peace I leave with you.' },
      },
    ]);
  });

  it('fails when a referenced passage has no text', () => {
    const build = () =>
      buildCorpus({
        topicRows: [{ topic: 'Peace', reference: 'John 1:1' }],
        meaningRows,
        bibles: [bible],
      });

    expect(build).toThrow(MissingTextError);
  });

  it('builds topic slugs', () => {
    expect(topicSlug('Judging others')).toBe('judging-others');
  });
});
