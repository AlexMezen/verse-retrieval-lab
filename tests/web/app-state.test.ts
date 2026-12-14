import { describe, expect, it } from 'vitest';
import { exclusiveIds } from '../../web/src/app-state';
import { verse } from '../support/fixtures';

const matches = (...ids: string[]) => ({
  kind: 'matches' as const,
  query: 'q',
  strategy: 's',
  items: ids.map((id) => ({ verse: verse(id), relevance: 1, redundancy: 0, rank: 1 })),
});

const none = { kind: 'no-confident-match' as const, query: 'q', strategy: 's', bestRelevance: 0 };

describe('exclusiveIds', () => {
  it('lists the verses that the other column lacks', () => {
    expect([...exclusiveIds(matches('a', 'b'), matches('b', 'c'))]).toEqual(['a']);
  });

  it('is empty when there is no match', () => {
    expect(exclusiveIds(none, matches('a')).size).toBe(0);
    expect(exclusiveIds(matches('a'), none).size).toBe(1);
  });
});
