import { catalogCoverage } from '../metrics/catalog-coverage';
import { distinctVerseRatio } from '../metrics/distinct-verse-ratio';
import { exposureGini } from '../metrics/exposure-gini';
import { intraListSimilarity } from '../metrics/intra-list-similarity';
import { precisionAtK } from '../metrics/precision-at-k';
import { topOneConcentration } from '../metrics/top-one-concentration';
import { roundMetric, type StrategyReport, type VerseCount } from './evaluator';
import type { Sweep } from './sweep';

export interface ReportHeader {
  readonly commit: string;
  readonly corpusSize: number;
  readonly evalSize: number;
  readonly modelId: string;
  readonly revision: string;
  readonly dtype: string;
  readonly candidatePoolSize: number;
  readonly resultSize: number;
}

export interface WatchedVerse {
  readonly id: string;
  readonly reference: string;
}

export interface EvalReport {
  readonly header: ReportHeader;
  readonly watched: WatchedVerse;
  readonly strategies: readonly StrategyReport[];
  readonly sweep: Sweep;
}

export function markdownTable(
  headings: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  return [headings, headings.map(() => '---'), ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}

export function metricTable(
  firstHeading: string,
  rows: readonly { label: string; metrics: Readonly<Record<string, number>> }[],
): string {
  const names = Object.keys(rows[0]?.metrics ?? {});
  return markdownTable(
    [firstHeading, ...names],
    rows.map((row) => [row.label, ...names.map((name) => String(row.metrics[name]))]),
  );
}

const listCounts = (counts: readonly VerseCount[]): string =>
  counts
    .slice(0, 3)
    .map((entry) => `${entry.reference} (${entry.count})`)
    .join(', ');

const countOf = (counts: readonly VerseCount[], id: string): number =>
  counts.find((entry) => entry.id === id)?.count ?? 0;

function compare(name: string, from: number, to: number): string {
  if (to === from) {
    return `${name} stays at ${from}`;
  }
  return `${name} ${to > from ? 'rises' : 'falls'} from ${from} to ${to} (${to > from ? '+' : ''}${roundMetric(to - from)})`;
}

function precisionVerdict(loss: number, tolerance: number): string {
  if (loss > tolerance) {
    return `The precision@5 loss of ${loss} is larger than the tolerance of ${tolerance}.`;
  }
  return `The change in precision@5 stays inside the tolerance of ${tolerance}.`;
}

export function findings({ strategies, watched, sweep }: EvalReport): readonly string[] {
  const [baseline, candidate] = strategies;
  if (!baseline || !candidate) {
    return [];
  }
  const change = (name: string): string =>
    compare(name, baseline.metrics[name] ?? 0, candidate.metrics[name] ?? 0);
  const isWatchedShown = (report: StrategyReport): string =>
    report.mostReturned.slice(0, 3).some((entry) => entry.id === watched.id)
      ? 'is one of the three most returned verses'
      : 'is not among the three most returned verses';
  return [
    `With ${candidate.label}, ${change(intraListSimilarity.name)}.`,
    `${change(precisionAtK.name)}.`,
    precisionVerdict(
      roundMetric(
        (baseline.metrics[precisionAtK.name] ?? 0) - (candidate.metrics[precisionAtK.name] ?? 0),
      ),
      sweep.recommendation.tolerance,
    ),
    `${change(distinctVerseRatio.name)}.`,
    `${change(catalogCoverage.name)}.`,
    `${change(exposureGini.name)}.`,
    `${change(topOneConcentration.name)}. MMR always keeps the first cosine result, so it cannot change which verse is ranked first.`,
    ...strategies.map(
      (report) =>
        `${watched.reference}, ${report.label}: in the top 5 for ${countOf(report.mostReturned, watched.id)} queries, ranked first for ${countOf(report.mostFrequentTopOne, watched.id)}. It ${isWatchedShown(report)}.`,
    ),
  ];
}

export function renderEvalReport(report: EvalReport): string {
  const { header, strategies, sweep } = report;
  return [
    '# Evaluation report',
    '',
    `- Corpus: ${header.corpusSize} passages`,
    `- Eval set: ${header.evalSize} situations`,
    `- Model: ${header.modelId} at ${header.revision.slice(0, 12)}, ${header.dtype}`,
    `- Candidate pool: ${header.candidatePoolSize}, results per query: ${header.resultSize}`,
    `- Commit: ${header.commit}`,
    '',
    'A verse counts as accepted when the topic index lists it under one of the topics expected for the situation. These are weak labels.',
    '',
    '## Strategies',
    '',
    metricTable('strategy', strategies),
    '',
    '## Most returned verses',
    '',
    markdownTable(
      ['strategy', 'top 5 slots', 'ranked first'],
      strategies.map((entry) => [
        entry.label,
        listCounts(entry.mostReturned),
        listCounts(entry.mostFrequentTopOne),
      ]),
    ),
    '',
    '## Findings',
    '',
    ...findings(report).map((finding) => `- ${finding}`),
    '',
    '## Lambda sweep',
    '',
    metricTable(
      'lambda',
      sweep.points.map((point) => ({ label: String(point.lambda), metrics: point.metrics })),
    ),
    '',
    sweep.recommendation.line,
    '',
  ].join('\n');
}

export function renderSweepCsv(points: Sweep['points']): string {
  const names = Object.keys(points[0]?.metrics ?? {});
  return [
    ['lambda', ...names].join(','),
    ...points.map((point) => [point.lambda, ...names.map((name) => point.metrics[name])].join(',')),
    '',
  ].join('\n');
}
