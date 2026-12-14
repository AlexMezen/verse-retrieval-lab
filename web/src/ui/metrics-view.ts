import type { EvalReport } from '../../../src/core/evaluation/report-writer';
import { renderSweepChart } from '../../../src/core/evaluation/sweep-chart';
import { element, required } from './dom';

function strategyTable({ strategies }: EvalReport): HTMLTableElement {
  const names = Object.keys(strategies[0]?.metrics ?? {});
  return element(
    'table',
    {},
    element(
      'thead',
      {},
      element(
        'tr',
        {},
        element('th', { scope: 'col' }, 'metric'),
        ...strategies.map((strategy) => element('th', { scope: 'col' }, strategy.label)),
      ),
    ),
    element(
      'tbody',
      {},
      ...names.map((name) =>
        element(
          'tr',
          {},
          element('th', { scope: 'row' }, name),
          ...strategies.map((strategy) => element('td', {}, String(strategy.metrics[name]))),
        ),
      ),
    ),
  );
}

export function renderMetrics(report: EvalReport): void {
  const { header, sweep } = report;
  const chart = new DOMParser().parseFromString(renderSweepChart(sweep), 'image/svg+xml');
  required('#metrics-note', HTMLElement).textContent =
    `Measured over ${header.evalSize} situations and ${header.corpusSize} passages with weak, topic-based labels. These numbers come from the committed evaluation report and are not recomputed here.`;
  required('#strategy-table', HTMLElement).replaceChildren(strategyTable(report));
  required('#sweep-chart', HTMLElement).replaceChildren(
    document.importNode(chart.documentElement, true),
  );
  required('#recommendation', HTMLElement).textContent = sweep.recommendation.line;
}
