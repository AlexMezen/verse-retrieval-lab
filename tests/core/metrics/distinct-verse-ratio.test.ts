import { describe, expect, it } from 'vitest';
import { distinctVerseRatio } from '../../../src/core/metrics/distinct-verse-ratio';
import { lists } from '../../support/metrics';

describe('distinct verse ratio@5', () => {
  it('divides unique verses by slots', () => {
    expect(distinctVerseRatio.compute({ lists, corpusSize: 6 })).toBe(3 / 8);
    expect(distinctVerseRatio.compute({ lists: [], corpusSize: 6 })).toBe(0);
  });
});
