import { type EvalReport, renderEvalReport } from '../src/core/evaluation/report-writer';
import { runExperiment } from '../src/core/evaluation/experiment';
import { runSweep } from '../src/core/evaluation/sweep';
import { createReranker } from '../src/core/rerank/create-reranker';
import { evaluationConfig, loadEvaluation, parseEvaluationArgs } from './lib/evaluation';
import { readJson, toJsonFile } from './lib/files';
import { currentCommit, publishReports, stale } from './lib/reports';
import { z } from 'zod';

const watchedId = 'Isa.41.10';
const { tolerance, mode } = parseEvaluationArgs();
const { set, index, model } = await loadEvaluation();

const strategies = runExperiment(
  [
    {
      label: 'cosine only',
      reranker: createReranker('cosine', evaluationConfig.lambda),
      index,
      config: evaluationConfig,
    },
    {
      label: `MMR (lambda ${evaluationConfig.lambda})`,
      reranker: createReranker('mmr', evaluationConfig.lambda),
      index,
      config: evaluationConfig,
    },
  ],
  set,
);
const sweep = runSweep(set, index, evaluationConfig, tolerance);

function render(commit: string): ReadonlyMap<string, string> {
  const report: EvalReport = {
    header: {
      commit,
      corpusSize: set.corpus.all().length,
      evalSize: set.cases.length,
      modelId: model.modelId,
      revision: model.revision,
      dtype: model.dtype,
      candidatePoolSize: evaluationConfig.candidatePoolSize,
      resultSize: evaluationConfig.resultSize,
    },
    watched: { id: watchedId, reference: set.corpus.byId(watchedId).reference },
    strategies,
    sweep,
  };
  return new Map([
    ['reports/eval-report.json', toJsonFile(report)],
    ['reports/eval-report.md', renderEvalReport(report)],
  ]);
}

async function recordedCommit(): Promise<string | undefined> {
  try {
    const schema = z.object({ header: z.object({ commit: z.string() }) });
    return schema.parse(await readJson('reports/eval-report.json')).header.commit;
  } catch {
    return undefined;
  }
}

const previous = await recordedCommit();
const unchanged = previous !== undefined && (await stale(render(previous))).length === 0;
await publishReports(render(unchanged ? previous : currentCommit()), mode);
console.log(sweep.recommendation.line);
