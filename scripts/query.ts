import { parseArgs } from 'node:util';
import { defaultRetrievalConfig } from '../src/config/defaults';
import { IdentityReranker } from '../src/core/rerank/identity-reranker';
import { createPipeline } from '../src/core/retrieval/pipeline-factory';
import { BruteForceVectorIndex } from '../src/core/vector/vector-index';
import { loadNodeEmbedder } from './lib/embedder';
import { loadCorpus, loadVectors } from './lib/load';

const { positionals } = parseArgs({ allowPositionals: true });
const query = positionals.join(' ').trim();

if (query === '') {
  console.error('Usage: npm run query -- "I am afraid before surgery"');
  process.exit(1);
}

const corpus = await loadCorpus();
const vectors = await loadVectors(
  'data/embeddings.f32',
  'data/embeddings.meta.json',
  corpus.all().map((verse) => verse.id),
);

const pipeline = createPipeline({
  embedder: await loadNodeEmbedder(),
  index: new BruteForceVectorIndex(vectors),
  corpus,
  reranker: new IdentityReranker(),
  config: { ...defaultRetrievalConfig },
});

const result = await pipeline.run(query);
console.log(`${result.strategy}: "${result.query}"`);
for (const { rank, verse, relevance, redundancy } of result.items) {
  console.log(
    `\n${rank}. ${verse.reference}  relevance ${relevance.toFixed(3)}  redundancy ${redundancy.toFixed(3)}  [${verse.topics.join(', ')}]`,
  );
  console.log(`   ${verse.text.bsb ?? verse.text.kjv ?? ''}`);
}
