import { corpusSchema } from '../config/schema';
import { InvalidDataError, UnknownVerseError } from '../domain/errors';
import type { CorpusRepository } from '../domain/ports';
import type { Verse } from '../domain/types';

export class StaticCorpus implements CorpusRepository {
  private readonly index: ReadonlyMap<string, Verse>;

  constructor(private readonly verses: readonly Verse[]) {
    this.index = new Map(verses.map((verse) => [verse.id, verse]));
    if (this.index.size !== verses.length) {
      throw new InvalidDataError('Corpus contains duplicate verse ids');
    }
  }

  static fromJson(data: unknown): StaticCorpus {
    return new StaticCorpus(corpusSchema.parse(data));
  }

  all(): readonly Verse[] {
    return this.verses;
  }

  byId(id: string): Verse {
    const verse = this.index.get(id);
    if (!verse) {
      throw new UnknownVerseError(id);
    }
    return verse;
  }
}
