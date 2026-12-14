import { describe, expect, it } from 'vitest';
import { parseBsbText, parseKjvVpl } from '../../../src/core/corpus/bible-formats';
import { InvalidDataError } from '../../../src/domain/errors';

describe('parseBsbText', () => {
  it('reads verse rows and skips the header', () => {
    const lines = parseBsbText('Verse\tBerean Standard Bible\r\nPsalm 23:1\t The LORD \r\n');

    expect(lines).toEqual([{ book: 'Psalm', chapter: 23, verse: 1, text: 'The LORD' }]);
  });

  it('rejects an unknown book', () => {
    expect(() => parseBsbText('Hezekiah 1:1\ttext')).toThrow(InvalidDataError);
  });
});

describe('parseKjvVpl', () => {
  it('removes paragraph marks and italic brackets', () => {
    const lines = parseKjvVpl('GEN 1:6 \u00b6 And the earth [was] without form.');

    expect(lines).toEqual([
      { book: 'Genesis', chapter: 1, verse: 6, text: 'And the earth was without form.' },
    ]);
  });
});
