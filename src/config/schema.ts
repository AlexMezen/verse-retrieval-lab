import { z } from 'zod';

const nonEmpty = z.string().min(1);

export const topicVerseRowsSchema = z
  .array(z.object({ topic: nonEmpty, position: z.number().int().positive(), reference: nonEmpty }))
  .min(1);

export const meaningRowsSchema = z
  .array(z.object({ reference: nonEmpty, meaning: nonEmpty, takeaway: nonEmpty }))
  .min(1);

export const verseSchema = z.object({
  id: nonEmpty,
  osis: nonEmpty,
  reference: nonEmpty,
  topics: z.array(nonEmpty).min(1),
  text: z.object({ bsb: nonEmpty.exactOptional(), kjv: nonEmpty.exactOptional() }),
  meaning: z.object({ explanation: nonEmpty, takeaway: nonEmpty }).exactOptional(),
});

export const corpusSchema = z.array(verseSchema).min(1);

export const vectorMetaSchema = z.object({
  modelId: nonEmpty,
  revision: nonEmpty,
  dtype: nonEmpty,
  dimension: z.number().int().positive(),
  count: z.number().int().positive(),
  composer: z.enum(['textOnly', 'textAndMeaning', 'query']),
  idOrder: z.array(nonEmpty).min(1),
  sha256: nonEmpty,
  libraryVersion: nonEmpty,
});

export type VectorMeta = z.infer<typeof vectorMetaSchema>;

export const evalCaseSchema = z
  .strictObject({
    id: nonEmpty,
    query: nonEmpty,
    topics: z.array(nonEmpty).min(1),
    kind: z.enum(['single', 'compound']),
    style: z.enum(['direct', 'indirect', 'emotional']),
  })
  .refine((entry) => entry.kind === 'single' || entry.topics.length > 1, {
    error: 'A compound case needs at least two topics',
  });

export const examplesSchema = z
  .array(z.strictObject({ id: nonEmpty, label: nonEmpty, query: nonEmpty }))
  .min(1);

export type Example = z.infer<typeof examplesSchema>[number];

export const retrievalConfigSchema = z
  .strictObject({
    candidatePoolSize: z.number().int().positive(),
    resultSize: z.number().int().positive(),
    lambda: z.number().min(0).max(1),
    minRelevance: z.number().min(-1).max(1),
  })
  .refine((config) => config.resultSize <= config.candidatePoolSize, {
    error: 'resultSize must not exceed candidatePoolSize',
  });

export type RetrievalConfig = z.infer<typeof retrievalConfigSchema>;
