import { MissingTextError } from '../../domain/errors';
import type { TranslationId } from '../../domain/types';
import type { Reference, VersePosition } from '../reference/reference';

export interface VerseLine {
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly text: string;
}

interface BookText {
  readonly texts: string[];
  readonly positions: Map<string, number>;
}

const key = ({ chapter, verse }: VersePosition): string => `${chapter}:${verse}`;

export class BibleText {
  private readonly books = new Map<string, BookText>();

  constructor(
    readonly translation: TranslationId,
    lines: readonly VerseLine[],
  ) {
    for (const line of lines) {
      const book: BookText = this.books.get(line.book) ?? { texts: [], positions: new Map() };
      book.positions.set(key(line), book.texts.length);
      book.texts.push(line.text);
      this.books.set(line.book, book);
    }
  }

  passage(reference: Reference, label: string): string {
    const book = this.books.get(reference.book.name);
    const first = book?.positions.get(key(reference.start));
    const last = book?.positions.get(key(reference.end));
    if (!book || first === undefined || last === undefined) {
      throw new MissingTextError(label, this.translation);
    }
    const text = book.texts
      .slice(first, last + 1)
      .filter((part) => part !== '')
      .join(' ');
    if (text === '') {
      throw new MissingTextError(label, this.translation);
    }
    return text;
  }
}
