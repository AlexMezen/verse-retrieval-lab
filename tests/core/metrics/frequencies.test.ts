import { describe, expect, it } from 'vitest';
import { countOccurrences, rankByCount, topOnes } from '../../../src/core/metrics/frequencies';
import { lists } from '../../support/metrics';

describe('frequencies', () => {
  it('counts ids', () => {
    expect(countOccurrences(lists.flat()).get('a')).toBe(4);
  });

  it('ranks by count and then id', () => {
    expect(rankByCount(['c', 'b', 'c', 'a']).map((entry) => entry.id)).toEqual(['c', 'a', 'b']);
  });

  it('takes the first id of each list', () => {
    expect(topOnes([...lists, []])).toEqual(['a', 'a', 'b', 'c']);
  });
});
