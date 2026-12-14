import type { Verse, VerseMeaning } from '../../domain/types';
import { parseReference, toOsis } from '../reference/reference';
import type { BibleText } from './bible-text';

export interface TopicRow {
  readonly topic: string;
  readonly reference: string;
}

export interface MeaningRow {
  readonly reference: string;
  readonly meaning: string;
  readonly takeaway: string;
}

export interface CorpusSources {
  readonly topicRows: readonly TopicRow[];
  readonly meaningRows: readonly MeaningRow[];
  readonly bibles: readonly BibleText[];
}

export const topicSlug = (topic: string): string => topic.trim().toLowerCase().replace(/\s+/g, '-');

export const compareIds = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export function buildCorpus({ topicRows, meaningRows, bibles }: CorpusSources): readonly Verse[] {
  const meanings = new Map<string, VerseMeaning>(
    meaningRows.map((row) => [
      toOsis(parseReference(row.reference)),
      { explanation: row.meaning, takeaway: row.takeaway },
    ]),
  );
  const passages = new Map<string, { reference: string; topics: Set<string> }>();
  for (const row of topicRows) {
    const osis = toOsis(parseReference(row.reference));
    const passage = passages.get(osis) ?? { reference: row.reference, topics: new Set<string>() };
    passage.topics.add(topicSlug(row.topic));
    passages.set(osis, passage);
  }
  return [...passages]
    .sort(([a], [b]) => compareIds(a, b))
    .map(([osis, { reference, topics }]) => {
      const parsed = parseReference(reference);
      const meaning = meanings.get(osis);
      return {
        id: osis,
        osis,
        reference,
        topics: [...topics].sort(compareIds),
        text: Object.fromEntries(
          bibles.map((bible) => [bible.translation, bible.passage(parsed, reference)]),
        ),
        ...(meaning ? { meaning } : {}),
      };
    });
}
