import { InvalidDataError } from '../../domain/errors';
import { findBook, findBookByVplCode, type Book } from '../reference/books';
import type { VerseLine } from './bible-text';

const tabSeparated = /^(.+?) (\d+):(\d+)\t(.*)$/;
const versePerLine = /^(\S+) (\d+):(\d+) (.*)$/;

export function parseBsbText(content: string): readonly VerseLine[] {
  return parseLines(content, tabSeparated, findBook, (text) => text.trim());
}

export function parseKjvVpl(content: string): readonly VerseLine[] {
  return parseLines(content, versePerLine, findBookByVplCode, (text) =>
    text
      .replace(/[\u00b6[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function parseLines(
  content: string,
  pattern: RegExp,
  resolveBook: (name: string) => Book | undefined,
  clean: (text: string) => string,
): readonly VerseLine[] {
  return content.split(/\r?\n/).flatMap((line) => {
    const match = pattern.exec(line);
    if (!match) {
      return [];
    }
    const [, name = '', chapter, verse, text = ''] = match;
    const book = resolveBook(name);
    if (!book) {
      throw new InvalidDataError(`Unknown book in Bible text: ${name}`);
    }
    return [{ book: book.name, chapter: Number(chapter), verse: Number(verse), text: clean(text) }];
  });
}
