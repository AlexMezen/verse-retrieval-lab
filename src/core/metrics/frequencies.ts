import type { Scored } from '../../domain/types';
import { byScoreThenId } from '../ordering';

export function countOccurrences(ids: readonly string[]): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

export const rankByCount = (ids: readonly string[]): readonly Scored[] =>
  [...countOccurrences(ids)].map(([id, score]) => ({ id, score })).sort(byScoreThenId);

export const topOnes = (lists: readonly (readonly string[])[]): readonly string[] =>
  lists.flatMap((list) => list.slice(0, 1));
