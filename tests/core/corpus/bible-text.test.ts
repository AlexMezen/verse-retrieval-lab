import { describe, expect, it } from 'vitest';
import { BibleText } from '../../../src/core/corpus/bible-text';
import { parseReference } from '../../../src/core/reference/reference';
import { MissingTextError } from '../../../src/domain/errors';

const line = (chapter: number, verse: number, text: string) => ({
  book: 'John',
  chapter,
  verse,
  text,
});

const bible = new BibleText('bsb', [
  line(1, 1, 'one'),
  line(1, 2, 'two'),
  line(1, 3, ''),
  line(2, 1, 'three'),
]);

const read = (reference: string): string => bible.passage(parseReference(reference), reference);

describe('BibleText', () => {
  it('joins a range in order', () => {
    expect(read('John 1:1-2')).toBe('one two');
  });

  it('expands a range across chapters and skips omitted verses', () => {
    expect(read('John 1:2-2:1')).toBe('two three');
  });

  it.each(['John 1:9', 'John 1:1-9', 'John 1:3', 'Acts 1:1'])('fails loudly for %s', (input) => {
    expect(() => read(input)).toThrow(MissingTextError);
  });
});
