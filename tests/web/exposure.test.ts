import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evalReportSchema } from '../../src/config/schema';
import { exposureRows } from '../../web/src/exposure';

const report = evalReportSchema.parse(JSON.parse(readFileSync('reports/eval-report.json', 'utf8')));

describe('exposureRows', () => {
  it('keeps the most returned verses and always shows the watched one', () => {
    const rows = exposureRows(report, 15);

    expect(rows.filter((row) => !row.watched).length).toBeGreaterThanOrEqual(14);
    expect(rows.filter((row) => row.watched).map((row) => row.id)).toEqual([report.watched.id]);
    expect(rows[0]?.counts).toHaveLength(report.strategies.length);
  });

  it('adds the watched verse when it is outside the limit', () => {
    expect(exposureRows(report, 1)).toHaveLength(2);
  });
});
