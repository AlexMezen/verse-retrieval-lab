import { MissingTextError } from '../../domain/errors';
import type { Verse } from '../../domain/types';

export interface DocumentComposer {
  readonly name: 'textOnly' | 'textAndMeaning';
  compose(verse: Verse): string;
}

function preferredText(verse: Verse): string {
  const text = verse.text.bsb ?? verse.text.kjv;
  if (text === undefined) {
    throw new MissingTextError(verse.reference, 'bsb or kjv');
  }
  return text;
}

export const textOnly: DocumentComposer = {
  name: 'textOnly',
  compose: preferredText,
};

export const textAndMeaning: DocumentComposer = {
  name: 'textAndMeaning',
  compose: (verse) =>
    verse.meaning ? `${preferredText(verse)} ${verse.meaning.explanation}` : preferredText(verse),
};
