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

const metricValues = z.record(nonEmpty, z.number());

const verseCounts = z.array(z.object({ id: nonEmpty, reference: nonEmpty, count: z.number() }));

export const evalReportSchema = z.object({
  header: z.object({
    commit: nonEmpty,
    corpusSize: z.number(),
    evalSize: z.number(),
    modelId: nonEmpty,
    revision: nonEmpty,
    dtype: nonEmpty,
    candidatePoolSize: z.number(),
    resultSize: z.number(),
  }),
  watched: z.object({ id: nonEmpty, reference: nonEmpty }),
  strategies: z.array(
    z.object({
      label: nonEmpty,
      metrics: metricValues,
      mostReturned: verseCounts,
      mostFrequentTopOne: verseCounts,
    }),
  ),
  sweep: z.object({
    points: z.array(z.object({ lambda: z.number(), metrics: metricValues })),
    recommendation: z.object({
      lambda: z.number().nullable(),
      tolerance: z.number(),
      baselinePrecision: z.number(),
      line: nonEmpty,
    }),
  }),
});
