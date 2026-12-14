import type { VectorMeta } from '../config/schema';
import { ModelMismatchError } from '../domain/errors';

const bytesPerValue = 4;

export function encodeVectors(vectors: readonly Float32Array[], dimension: number): Uint8Array {
  const bytes = new Uint8Array(vectors.length * dimension * bytesPerValue);
  const view = new DataView(bytes.buffer);
  vectors.forEach((vector, row) => {
    if (vector.length !== dimension) {
      throw new ModelMismatchError(`Expected ${dimension} values, got ${vector.length}`);
    }
    vector.forEach((value, column) => {
      view.setFloat32((row * dimension + column) * bytesPerValue, value, true);
    });
  });
  return bytes;
}

export function decodeVectors(bytes: Uint8Array, dimension: number): readonly Float32Array[] {
  const rowBytes = dimension * bytesPerValue;
  if (bytes.byteLength % rowBytes !== 0) {
    throw new ModelMismatchError(`Vector file size does not fit dimension ${dimension}`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return Array.from({ length: bytes.byteLength / rowBytes }, (_, row) =>
    Float32Array.from({ length: dimension }, (__, column) =>
      view.getFloat32(row * rowBytes + column * bytesPerValue, true),
    ),
  );
}

export interface ExpectedVectors {
  readonly modelId: string;
  readonly dimension: number;
  readonly ids: readonly string[];
}

export function readVectorSet(
  meta: VectorMeta,
  bytes: Uint8Array,
  expected: ExpectedVectors,
): ReadonlyMap<string, Float32Array> {
  if (meta.modelId !== expected.modelId || meta.dimension !== expected.dimension) {
    throw new ModelMismatchError(
      `Vectors were built with ${meta.modelId} (${meta.dimension} dimensions), ` +
        `but ${expected.modelId} (${expected.dimension} dimensions) is in use`,
    );
  }
  const vectors = decodeVectors(bytes, meta.dimension);
  const known = new Set(meta.idOrder);
  const complete =
    meta.count === expected.ids.length &&
    meta.idOrder.length === meta.count &&
    vectors.length === meta.count &&
    expected.ids.every((id) => known.has(id));
  if (!complete) {
    throw new ModelMismatchError('Stored vectors do not match the ids they are meant to cover');
  }
  return new Map(meta.idOrder.map((id, row) => [id, vectors[row] ?? new Float32Array()]));
}
