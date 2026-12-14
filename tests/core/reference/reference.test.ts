import { describe, expect, it } from 'vitest';
import { books, findBook, findBookByVplCode } from '../../../src/core/reference/books';
import { parseReference, toOsis } from '../../../src/core/reference/reference';
import { InvalidReferenceError } from '../../../src/domain/errors';

describe('books', () => {
  it('lists the 66 books with unique codes', () => {
    expect(books).toHaveLength(66);
    expect(new Set(books.map((book) => book.osis)).size).toBe(66);
    expect(new Set(books.map((book) => book.vplCode)).size).toBe(66);
  });

  it('finds books by name, alias and file code', () => {
    expect(findBook('psalms')?.osis).toBe('Ps');
    expect(findBookByVplCode('MAR')?.name).toBe('Mark');
  });
});

describe('parseReference', () => {
  it.each([
    ['Isaiah 41:10', 'Isa.41.10'],
    ['Philippians 4:6-7', 'Phil.4.6-Phil.4.7'],
    ['1 Corinthians 13:4\u20137', '1Cor.13.4-1Cor.13.7'],
    ['2 Corinthians 4:16-5:1', '2Cor.4.16-2Cor.5.1'],
    ['Song of Solomon 8:7', 'Song.8.7'],
  ])('converts %s to OSIS', (input, osis) => {
    expect(toOsis(parseReference(input))).toBe(osis);
  });

  it.each(['Hezekiah 1:1', 'John 3', 'John 3:16-15', ''])('rejects "%s"', (input) => {
    expect(() => parseReference(input)).toThrow(InvalidReferenceError);
  });
});
