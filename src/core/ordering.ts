import type { Scored } from '../domain/types';

export const compareIds = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export const byScoreThenId = (a: Scored, b: Scored): number =>
  b.score - a.score || compareIds(a.id, b.id);
