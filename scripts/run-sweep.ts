import { markdownTable, metricTable, renderSweepCsv } from '../src/core/evaluation/report-writer';
import { runExperiment } from '../src/core/evaluation/experiment';
import { runSweep } from '../src/core/evaluation/sweep';
import { renderSweepChart } from '../src/core/evaluation/sweep-chart';
import { createReranker, type StrategyName } from '../src/core/rerank/create-reranker';
import { textAndMeaning, textOnly } from '../src/core/retrieval/document-composer';
import { evaluationConfig, loadEvaluation, parseEvaluationArgs } from './lib/evaluation';
import { toJsonFile } from './lib/files';
import { publishReports } from './lib/reports';

const poolSizes = [10, 20, 30, 50] as const;

const { tolerance, mode } = parseEvaluationArgs();
const { set, index, loadIndex } = await loadEvaluation();
const sweep = runSweep(set, index, evaluationConfig, tolerance);

const mmr = `MMR (lambda ${evaluationConfig.lambda})`;
const composerIndexes = [
  { composer: textOnly.name, index },
  {
    composer: textAndMeaning.name,
    index: await loadIndex('data/ablation/embeddings.text-and-meaning'),
  },
];
const strategyFor = (strategy: StrategyName) => createReranker(strategy, evaluationConfig.lambda);

const composers = runExperiment(
  composerIndexes.flatMap((entry) => [
    {
      label: `${entry.composer}, cosine only`,
      reranker: strategyFor('cosine'),
      index: entry.index,
      config: evaluationConfig,
    },
    {
      label: `${entry.composer}, ${mmr}`,
      reranker: strategyFor('mmr'),
      index: entry.index,
      config: evaluationConfig,
    },
  ]),
  set,
);

const pools = runExperiment(
  poolSizes.map((candidatePoolSize) => ({
    label: `${mmr}, pool ${candidatePoolSize}`,
    reranker: strategyFor('mmr'),
    index,
    config: { ...evaluationConfig, candidatePoolSize },
  })),
  set,
);

const notes = set.corpus.all().filter((verse) => verse.meaning).length;
const exposure = composers.map((report) => [
  report.label,
  report.mostReturned
    .slice(0, 3)
    .map((entry) => `${entry.reference} (${entry.count})`)
    .join(', '),
]);

const ablations = [
  '# Ablations',
  '',
  '## Document composer',
  '',
  `textOnly embeds the verse text. textAndMeaning appends the plain-English note where one exists (${notes} of ${set.corpus.all().length} passages).`,
  '',
  metricTable('variant', composers),
  '',
  markdownTable(['variant', 'most returned verses'], exposure),
  '',
  '## Candidate pool size',
  '',
  'Cosine only is not listed because its top 5 does not depend on the pool size.',
  '',
  metricTable('variant', pools),
  '',
].join('\n');

await publishReports(
  new Map([
    ['reports/sweep.csv', renderSweepCsv(sweep.points)],
    ['reports/sweep.json', toJsonFile(sweep)],
    ['reports/sweep.svg', renderSweepChart(sweep)],
    ['reports/ablations.json', toJsonFile({ composers, pools })],
    ['reports/ablations.md', ablations],
  ]),
  mode,
);
console.log(sweep.recommendation.line);
