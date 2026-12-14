import { describe, expect, it } from 'vitest';
import { textAndMeaning, textOnly } from '../../../src/core/retrieval/document-composer';
import { MissingTextError } from '../../../src/domain/errors';
import type { Verse } from '../../../src/domain/types';

const verse: Verse = {
  id: 'Ps.23.1',
  osis: 'Ps.23.1',
  reference: 'Psalm 23:1',
  topics: ['peace'],
  text: { bsb: 'BSB text.', kjv: 'KJV text.' },
  meaning: { explanation: 'A plain note.', takeaway: 'Rest.' },
};

describe('document composers', () => {
  it('uses BSB text and never the topic names', () => {
    expect(textOnly.compose(verse)).toBe('BSB text.');
  });

  it('falls back to KJV', () => {
    expect(textOnly.compose({ ...verse, text: { kjv: 'KJV text.' } })).toBe('KJV text.');
  });

  it('appends the meaning when there is one', () => {
    const { meaning, ...bare } = verse;

    expect(meaning).toBeDefined();
    expect(textAndMeaning.compose(verse)).toBe('BSB text. A plain note.');
    expect(textAndMeaning.compose(bare)).toBe('BSB text.');
  });

  it('fails when a verse has no text', () => {
    expect(() => textOnly.compose({ ...verse, text: {} })).toThrow(MissingTextError);
  });
});
