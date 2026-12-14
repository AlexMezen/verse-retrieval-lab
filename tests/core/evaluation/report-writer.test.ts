import { describe, expect, it } from 'vitest';
import {
  type EvalReport,
  findings,
  metricTable,
  renderEvalReport,
  renderSweepCsv,
} from '../../../src/core/evaluation/report-writer';

const counts = (id: string, count: number) => [{ id, reference: `ref ${id}`, count }];

const strategy = (label: string, similarity: number, shown: string) => ({
  label,
  metrics: {
    'precision@5': 0.5,
    'intra-list similarity@5': similarity,
    'exposure Gini': 0.7,
    'top-1 concentration': 0.1,
  },
  mostReturned: counts(shown, 9),
  mostFrequentTopOne: counts(shown, 3),
});

const report: EvalReport = {
  header: {
    commit: 'abc1234',
    corpusSize: 10,
    evalSize: 4,
    modelId: 'model',
    revision: '0123456789abcdef',
    dtype: 'q8',
    candidatePoolSize: 30,
    resultSize: 5,
  },
  watched: { id: 'w', reference: 'Isaiah 41:10' },
  strategies: [strategy('cosine only', 0.6, 'w'), strategy('MMR', 0.4, 'other')],
  sweep: {
    points: [{ lambda: 0.5, metrics: { 'precision@5': 0.5 } }],
    recommendation: { lambda: 0.5, tolerance: 0.03, baselinePrecision: 0.5, line: 'Use 0.5.' },
  },
};

describe('report writer', () => {
  it('builds a markdown table from metric names', () => {
    expect(metricTable('strategy', [{ label: 'a', metrics: { m: 1 } }])).toBe(
      '| strategy | m |\n| --- | --- |\n| a | 1 |',
    );
  });

  it('states changes, stillness and the watched verse as measured', () => {
    const text = findings(report).join('\n');

    expect(text).toContain('intra-list similarity@5 falls from 0.6 to 0.4 (-0.2)');
    expect(text).toContain('precision@5 stays at 0.5');
    expect(text).toContain('cosine only: in the top 5 for 9 queries, ranked first for 3');
    expect(text).toContain('MMR: in the top 5 for 0 queries');
    expect(text).toContain('is not among the three most returned verses');
  });

  it('says whether the precision change is inside the tolerance', () => {
    const lower = strategy('MMR', 0.4, 'w');
    const costly = {
      ...report,
      strategies: [
        strategy('cosine', 0.6, 'w'),
        { ...lower, metrics: { ...lower.metrics, 'precision@5': 0.4 } },
      ],
    };

    expect(findings(report).join()).toContain('stays inside the tolerance of 0.03');
    expect(findings(costly).join()).toContain('loss of 0.1 is larger than the tolerance');
  });

  it('reports a rise with a plus sign and stays quiet without two strategies', () => {
    const worse = { ...report, strategies: [strategy('a', 0.4, 'w'), strategy('b', 0.6, 'w')] };

    expect(findings(worse)[0]).toContain('rises from 0.4 to 0.6 (+0.2)');
    expect(findings({ ...report, strategies: [] })).toEqual([]);
  });

  it('renders the header, the commit and the recommendation', () => {
    const markdown = renderEvalReport(report);

    expect(markdown).toContain('- Commit: abc1234');
    expect(markdown).toContain('- Model: model at 0123456789ab, q8');
    expect(markdown).toContain('Use 0.5.');
  });
});

describe('renderSweepCsv', () => {
  it('writes one row per lambda with metric names as columns', () => {
    expect(renderSweepCsv([{ lambda: 0.5, metrics: { a: 1, b: 2 } }])).toBe(
      'lambda,a,b\n0.5,1,2\n',
    );
  });
});
