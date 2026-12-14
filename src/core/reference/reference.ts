import { InvalidReferenceError } from '../../domain/errors';
import { findBook, type Book } from './books';

export interface VersePosition {
  readonly chapter: number;
  readonly verse: number;
}

export interface Reference {
  readonly book: Book;
  readonly start: VersePosition;
  readonly end: VersePosition;
}

const pattern = /^(.+?)\s+(\d+):(\d+)(?:\s*[-\u2013]\s*(?:(\d+):)?(\d+))?$/;

export function parseReference(input: string): Reference {
  const match = pattern.exec(input.trim());
  const book = findBook(match?.[1] ?? '');
  if (!match || !book) {
    throw new InvalidReferenceError(input);
  }
  const start = { chapter: Number(match[2]), verse: Number(match[3]) };
  const end =
    match[5] === undefined
      ? start
      : { chapter: Number(match[4] ?? match[2]), verse: Number(match[5]) };
  if (compare(start, end) > 0) {
    throw new InvalidReferenceError(input);
  }
  return { book, start, end };
}

export function toOsis({ book, start, end }: Reference): string {
  const point = (position: VersePosition): string =>
    `${book.osis}.${position.chapter}.${position.verse}`;
  return compare(start, end) === 0 ? point(start) : `${point(start)}-${point(end)}`;
}

function compare(a: VersePosition, b: VersePosition): number {
  return a.chapter - b.chapter || a.verse - b.verse;
}
