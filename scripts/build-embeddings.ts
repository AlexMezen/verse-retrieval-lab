import { encodeVectors } from '../src/adapters/binary-vectors';
import { StaticCorpus } from '../src/adapters/static-corpus';
import { embeddingModel } from '../src/config/defaults';
import { examplesSchema, type VectorMeta, vectorMetaSchema } from '../src/config/schema';
import { parseEvalCases } from '../src/core/evaluation/eval-case';
import { textAndMeaning, textOnly } from '../src/core/retrieval/document-composer';
import { libraryVersion, loadNodeEmbedder } from './lib/embedder';
import { readJson, readText, sha256, toJsonFile, writeOutput } from './lib/files';

interface VectorJob {
  readonly binaryPath: string;
  readonly metaPath: string;
  readonly composer: VectorMeta['composer'];
  readonly documents: readonly { readonly id: string; readonly text: string }[];
}

const corpus = StaticCorpus.fromJson(await readJson('data/verses.json'));
const cases = parseEvalCases(await readText('data/eval/situations.jsonl'));
const examples = examplesSchema.parse(await readJson('data/examples.json'));

const corpusJob = (composer: typeof textOnly, base: string): VectorJob => ({
  binaryPath: `${base}.f32`,
  metaPath: `${base}.meta.json`,
  composer: composer.name,
  documents: corpus.all().map((verse) => ({ id: verse.id, text: composer.compose(verse) })),
});

const jobs: readonly VectorJob[] = [
  corpusJob(textOnly, 'data/embeddings'),
  corpusJob(textAndMeaning, 'data/ablation/embeddings.text-and-meaning'),
  {
    binaryPath: 'data/eval/situations.embeddings.f32',
    metaPath: 'data/eval/situations.meta.json',
    composer: 'query',
    documents: cases.map((entry) => ({ id: entry.id, text: entry.query })),
  },
  {
    binaryPath: 'data/examples.embeddings.f32',
    metaPath: 'data/examples.meta.json',
    composer: 'query',
    documents: examples.map((example) => ({ id: example.id, text: example.query })),
  },
];

const embedder = await loadNodeEmbedder();

for (const job of jobs) {
  const vectors = await embedder.embed(job.documents.map((document) => document.text));
  const bytes = encodeVectors(vectors, embedder.dimension);
  const meta = vectorMetaSchema.parse({
    modelId: embedder.modelId,
    revision: embeddingModel.revision,
    dtype: embeddingModel.dtype,
    dimension: embedder.dimension,
    count: job.documents.length,
    composer: job.composer,
    idOrder: job.documents.map((document) => document.id),
    sha256: sha256(bytes),
    libraryVersion,
  });
  await writeOutput(job.binaryPath, bytes);
  await writeOutput(job.metaPath, toJsonFile(meta));
  console.log(`${job.binaryPath}: ${meta.count} vectors`);
}
