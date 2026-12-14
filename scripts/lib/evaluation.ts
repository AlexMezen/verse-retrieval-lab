import { parseArgs } from 'node:util';
import { z } from 'zod';
import { defaultRetrievalConfig, embeddingModel } from '../../src/config/defaults';
import { parseEvalCases } from '../../src/core/evaluation/eval-case';
import type { EvaluationSet } from '../../src/core/evaluation/evaluator';
import { metricRegistry } from '../../src/core/metrics/metric-registry';
import { BruteForceVectorIndex } from '../../src/core/vector/vector-index';
import { readText } from './files';
import { loadCorpus, loadVectors } from './load';

export const evaluationConfig = { ...defaultRetrievalConfig, minRelevance: -1 };

export function parseEvaluationArgs(): { tolerance: number; mode: 'write' | 'check' } {
  const { values } = parseArgs({
    options: {
      tolerance: { type: 'string', default: '0.03' },
      check: { type: 'boolean', default: false },
    },
  });
  return {
    tolerance: z.coerce.number().min(0).max(1).parse(values.tolerance),
    mode: values.check ? 'check' : 'write',
  };
}

export async function loadEvaluation() {
  const corpus = await loadCorpus();
  const ids = corpus.all().map((verse) => verse.id);
  const cases = parseEvalCases(await readText('data/eval/situations.jsonl'));
  const queryVectors = await loadVectors(
    'data/eval/situations.embeddings.f32',
    'data/eval/situations.meta.json',
    cases.map((entry) => entry.id),
  );
  const loadIndex = async (base: string) =>
    new BruteForceVectorIndex(await loadVectors(`${base}.f32`, `${base}.meta.json`, ids));
  const set: EvaluationSet = { cases, queryVectors, corpus, metrics: metricRegistry };
  return { set, loadIndex, index: await loadIndex('data/embeddings'), model: embeddingModel };
}
