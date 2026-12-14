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
