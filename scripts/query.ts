import { parseArgs } from 'node:util';
import { z } from 'zod';
import { defaultRetrievalConfig } from '../src/config/defaults';
import { createReranker, strategyNames } from '../src/core/rerank/create-reranker';
import { createPipeline } from '../src/core/retrieval/pipeline-factory';
import { BruteForceVectorIndex } from '../src/core/vector/vector-index';
import type { RetrievalResult } from '../src/domain/types';
import { loadNodeEmbedder } from './lib/embedder';
import { loadCorpus, loadVectors } from './lib/load';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    strategy: { type: 'string' },
    lambda: { type: 'string' },
    translation: { type: 'string', default: 'bsb' },
  },
});

const query = positionals.join(' ').trim();

if (query === '') {
  console.error(
    'Usage: npm run query -- "I am afraid before surgery" [--strategy cosine|mmr] [--lambda 0.7] [--translation bsb|kjv]',
  );
  process.exit(1);
}

const options = z
  .object({
    strategies: z.array(z.enum(strategyNames)),
    lambda: z.coerce.number().min(0).max(1),
    translation: z.enum(['bsb', 'kjv']),
  })
  .parse({
    strategies: values.strategy === undefined ? [...strategyNames] : [values.strategy],
    lambda: values.lambda ?? defaultRetrievalConfig.lambda,
    translation: values.translation,
  });

const corpus = await loadCorpus();
const vectors = await loadVectors(
  'data/embeddings.f32',
  'data/embeddings.meta.json',
  corpus.all().map((verse) => verse.id),
);
const index = new BruteForceVectorIndex(vectors);
const embedder = await loadNodeEmbedder();

function print(result: RetrievalResult): void {
  console.log(`\n=== ${result.strategy}: "${result.query}"`);
  if (result.kind === 'no-confident-match') {
    console.log(
      `\nNo confident match. The closest verse scores ${result.bestRelevance.toFixed(3)}, below ${defaultRetrievalConfig.minRelevance}.`,
    );
    return;
  }
  for (const { rank, verse, relevance, redundancy } of result.items) {
    console.log(
      `\n${rank}. ${verse.reference}  relevance ${relevance.toFixed(3)}  redundancy ${redundancy.toFixed(3)}  [${verse.topics.join(', ')}]`,
    );
    console.log(`   ${verse.text[options.translation] ?? ''}`);
  }
}

for (const strategy of options.strategies) {
  const pipeline = createPipeline({
    embedder,
    index,
    corpus,
    reranker: createReranker(strategy, options.lambda),
    config: { ...defaultRetrievalConfig, lambda: options.lambda },
  });
  print(await pipeline.run(query));
}
