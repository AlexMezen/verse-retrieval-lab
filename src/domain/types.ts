export const translationIds = ['bsb', 'kjv'] as const;

export type TranslationId = (typeof translationIds)[number];

export interface VerseMeaning {
  readonly explanation: string;
  readonly takeaway: string;
}

export interface Verse {
  readonly id: string;
  readonly osis: string;
  readonly reference: string;
  readonly topics: readonly string[];
  readonly text: Readonly<Partial<Record<TranslationId, string>>>;
  readonly meaning?: VerseMeaning;
}

export interface Scored {
  readonly id: string;
  readonly score: number;
}

export interface RankedCandidate {
  readonly id: string;
  readonly relevance: number;
  readonly redundancy: number;
}

export interface RankedVerse {
  readonly verse: Verse;
  readonly relevance: number;
  readonly redundancy: number;
  readonly rank: number;
}

export interface Matches {
  readonly kind: 'matches';
  readonly query: string;
  readonly strategy: string;
  readonly items: readonly RankedVerse[];
}

export interface NoConfidentMatch {
  readonly kind: 'no-confident-match';
  readonly query: string;
  readonly strategy: string;
  readonly bestRelevance: number;
}

export type RetrievalResult = Matches | NoConfidentMatch;
