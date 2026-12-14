import { describe, expect, it } from 'vitest';
import { StaticCorpus } from '../../src/adapters/static-corpus';
import { InvalidDataError, UnknownVerseError } from '../../src/domain/errors';

const verse = {
  id: 'John.14.27',
  osis: 'John.14.27',
  reference: 'John 14:27',
  topics: ['peace'],
  text: { bsb: 'Peace I leave with you.' },
};

describe('StaticCorpus', () => {
  it('looks verses up by id', () => {
    const corpus = StaticCorpus.fromJson([verse]);

    expect(corpus.byId('John.14.27')).toEqual(verse);
    expect(corpus.all()).toHaveLength(1);
  });

  it('throws for an unknown id', () => {
    expect(() => StaticCorpus.fromJson([verse]).byId('Hez.1.1')).toThrow(UnknownVerseError);
  });

  it('rejects malformed and duplicated data', () => {
    expect(() => StaticCorpus.fromJson([{ ...verse, topics: [] }])).toThrow();
    expect(() => StaticCorpus.fromJson([verse, verse])).toThrow(InvalidDataError);
  });
});
