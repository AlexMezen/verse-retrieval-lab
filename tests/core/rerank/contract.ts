import { describe, expect, it } from 'vitest';
import type { Reranker } from '../../../src/core/rerank/reranker';
import { indexOf } from '../../support/fixtures';

export function describeRerankerContract(label: string, createSubject: () => Reranker): void {
  const index = indexOf({ a: [1, 0, 0], b: [0.9, 0.1, 0], c: [0, 1, 0], d: [0, 0, 1] });
  const query = Float32Array.from([1, 0.5, 0.2]);
  const candidates = index.search(query, 4);
  const rerank = (limit: number, input = candidates) =>
    createSubject().rerank({ query, candidates: input, index, limit });

  describe(`${label} follows the reranker contract`, () => {
    it.each([0, 2, 4, 9])('returns min(limit, candidates) results for limit %i', (limit) => {
      expect(rerank(limit)).toHaveLength(Math.min(limit, candidates.length));
    });

    it('never repeats an id', () => {
      const ids = rerank(8, [...candidates, ...candidates]).map((entry) => entry.id);

      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toHaveLength(4);
    });

    it('keeps relevance as the score it was given', () => {
      const scores = new Map(candidates.map((candidate) => [candidate.id, candidate.score]));

      for (const entry of rerank(4)) {
        expect(entry.relevance).toBe(scores.get(entry.id));
      }
    });

    it('starts with the most relevant candidate', () => {
      expect(rerank(3)[0]?.id).toBe(candidates[0]?.id);
      expect(rerank(3)[0]?.redundancy).toBe(0);
    });

    it('is deterministic and does not mutate its input', () => {
      const input = [...candidates].reverse();
      const copy = structuredClone(input);

      expect(rerank(4, input)).toEqual(rerank(4, input));
      expect(input).toEqual(copy);
    });

    it('handles an empty candidate list', () => {
      expect(rerank(5, [])).toEqual([]);
    });
  });
}
