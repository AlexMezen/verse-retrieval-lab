import type { EvalReport } from '../../../src/core/evaluation/report-writer';
import { type ExposureRow, exposureRows } from '../exposure';
import { element, required } from './dom';

const rowsShown = 15;

function bar(count: number, most: number, series: number, label: string): HTMLElement {
  const fill = element('span', { class: `bar series-${series}` });
  fill.style.width = `${(count / most) * 100}%`;
  return element(
    'span',
    { class: 'bar-line', title: `${label}: ${count}` },
    element('span', { class: 'bar-track' }, fill),
    element('span', { class: 'bar-count' }, String(count)),
  );
}

function row(entry: ExposureRow, most: number, labels: readonly string[]): HTMLElement {
  return element(
    'li',
    { class: entry.watched ? 'exposure-row watched' : 'exposure-row' },
    element(
      'span',
      { class: 'exposure-name' },
      entry.reference,
      ...(entry.watched ? [element('span', { class: 'badge' }, 'watched')] : []),
    ),
    element(
      'span',
      { class: 'exposure-bars' },
      ...entry.counts.map((count, series) => bar(count, most, series, labels[series] ?? '')),
    ),
  );
}

export function renderExposure(report: EvalReport): void {
  const rows = exposureRows(report, rowsShown);
  const labels = report.strategies.map((strategy) => strategy.label);
  const most = Math.max(1, ...rows.flatMap((entry) => entry.counts));
  required('#exposure-legend', HTMLElement).replaceChildren(
    ...labels.map((label, series) =>
      element('li', {}, element('span', { class: `swatch series-${series}` }), label),
    ),
  );
  required('#exposure-chart', HTMLElement).replaceChildren(
    ...rows.map((entry) => row(entry, most, labels)),
  );
}
