import type { EvalReport } from '../../src/core/evaluation/report-writer';
import { byScoreThenId } from '../../src/core/ordering';

export interface ExposureRow {
  readonly id: string;
  readonly reference: string;
  readonly counts: readonly number[];
  readonly watched: boolean;
}

export function exposureRows(
  { strategies, watched }: EvalReport,
  limit: number,
): readonly ExposureRow[] {
  const references = new Map<string, string>([[watched.id, watched.reference]]);
  const totals = new Map<string, number>();
  for (const strategy of strategies) {
    for (const { id, reference, count } of strategy.mostReturned) {
      references.set(id, reference);
      totals.set(id, (totals.get(id) ?? 0) + count);
    }
  }
  const top = [...totals]
    .map(([id, score]) => ({ id, score }))
    .sort(byScoreThenId)
    .slice(0, limit)
    .map((entry) => entry.id);
  const ids = top.includes(watched.id) ? top : [...top, watched.id];
  return ids.map((id) => ({
    id,
    reference: references.get(id) ?? id,
    counts: strategies.map(
      (strategy) => strategy.mostReturned.find((entry) => entry.id === id)?.count ?? 0,
    ),
    watched: id === watched.id,
  }));
}
