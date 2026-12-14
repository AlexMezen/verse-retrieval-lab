import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { StaticCorpus } from '../../src/adapters/static-corpus';
import { embeddingModel } from '../../src/config/defaults';
import { decodeVectors, encodeVectors, readVectorSet } from '../../src/adapters/binary-vectors';
import { type VectorMeta, vectorMetaSchema } from '../../src/config/schema';
import { ModelMismatchError } from '../../src/domain/errors';

const vectors = [Float32Array.from([0.5, -1]), Float32Array.from([2, 3])];
const bytes = encodeVectors(vectors, 2);
const meta: VectorMeta = {
  modelId: 'model',
  revision: 'r1',
  dtype: 'q8',
  dimension: 2,
  count: 2,
  composer: 'textOnly',
  idOrder: ['a', 'b'],
  sha256: 'unused',
  libraryVersion: '0',
};
const expected = { modelId: 'model', dimension: 2, ids: ['b', 'a'] };

describe('binary vectors', () => {
  it('reads back what was written', () => {
    expect(decodeVectors(bytes, 2)).toEqual(vectors);
  });

  it('maps each id to its row', () => {
    expect(readVectorSet(meta, bytes, expected).get('b')).toEqual(vectors[1]);
  });

  it('rejects a vector of the wrong size', () => {
    expect(() => encodeVectors(vectors, 3)).toThrow(ModelMismatchError);
    expect(() => decodeVectors(bytes, 3)).toThrow(ModelMismatchError);
  });

  it.each([
    ['another model', { ...expected, modelId: 'other' }],
    ['another dimension', { ...expected, dimension: 4 }],
    ['a different corpus size', { ...expected, ids: ['a'] }],
    ['an unknown id', { ...expected, ids: ['a', 'c'] }],
  ])('rejects %s', (_, wrong) => {
    expect(() => readVectorSet(meta, bytes, wrong)).toThrow(ModelMismatchError);
  });
});

describe('committed corpus vectors', () => {
  it.each([['data/embeddings'], ['data/ablation/embeddings.text-and-meaning']])(
    'cover every verse and match their checksum: %s',
    (base) => {
      const corpus = StaticCorpus.fromJson(JSON.parse(readFileSync('data/verses.json', 'utf8')));
      const committed = vectorMetaSchema.parse(
        JSON.parse(readFileSync(`${base}.meta.json`, 'utf8')),
      );
      const binary = readFileSync(`${base}.f32`);

      const set = readVectorSet(committed, binary, {
        modelId: embeddingModel.modelId,
        dimension: embeddingModel.dimension,
        ids: corpus.all().map((verse) => verse.id),
      });

      expect(set.size).toBe(corpus.all().length);
      expect(createHash('sha256').update(binary).digest('hex')).toBe(committed.sha256);
    },
  );
});
