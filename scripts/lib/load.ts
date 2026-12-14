import { readVectorSet } from '../../src/adapters/binary-vectors';
import { StaticCorpus } from '../../src/adapters/static-corpus';
import { embeddingModel } from '../../src/config/defaults';
import { vectorMetaSchema } from '../../src/config/schema';
import { InvalidDataError } from '../../src/domain/errors';
import { readBytes, readJson, sha256 } from './files';

export async function loadCorpus(): Promise<StaticCorpus> {
  return StaticCorpus.fromJson(await readJson('data/verses.json'));
}

export async function loadVectors(
  binaryPath: string,
  metaPath: string,
  ids: readonly string[],
): Promise<ReadonlyMap<string, Float32Array>> {
  const meta = vectorMetaSchema.parse(await readJson(metaPath));
  const bytes = await readBytes(binaryPath);
  if (sha256(bytes) !== meta.sha256) {
    throw new InvalidDataError(`${binaryPath} does not match ${metaPath}. Run npm run embed.`);
  }
  return readVectorSet(meta, bytes, {
    modelId: embeddingModel.modelId,
    dimension: embeddingModel.dimension,
    ids,
  });
}
