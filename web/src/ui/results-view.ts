import type { RankedVerse, RetrievalResult, TranslationId } from '../../../src/domain/types';
import { element } from './dom';

export interface ColumnView {
  readonly result: RetrievalResult;
  readonly translation: TranslationId;
  readonly exclusive: ReadonlySet<string>;
}

const topicName = (slug: string): string => slug.replaceAll('-', ' ');

function verseCard(
  { verse, relevance, redundancy }: RankedVerse,
  { translation, exclusive }: ColumnView,
): HTMLLIElement {
  const onlyHere = exclusive.has(verse.id);
  return element(
    'li',
    { class: onlyHere ? 'verse only-here' : 'verse' },
    element(
      'div',
      { class: 'verse-head' },
      element('h4', {}, verse.reference),
      ...(onlyHere ? [element('span', { class: 'badge' }, 'only in this column')] : []),
    ),
    element('p', { class: 'verse-text' }, verse.text[translation] ?? ''),
    element(
      'p',
      { class: 'scores' },
      `relevance ${relevance.toFixed(3)} · redundancy ${redundancy.toFixed(3)}`,
    ),
    element(
      'ul',
      { class: 'topics', 'aria-label': 'Topics' },
      ...verse.topics.map((topic) => element('li', {}, topicName(topic))),
    ),
  );
}

export function renderColumn(container: HTMLElement, view: ColumnView): void {
  const { result } = view;
  if (result.kind === 'no-confident-match') {
    container.replaceChildren(
      element(
        'p',
        { class: 'no-match' },
        `No confident match. The closest verse scores only ${result.bestRelevance.toFixed(3)}.`,
      ),
    );
    return;
  }
  container.replaceChildren(
    element('ol', { class: 'verses' }, ...result.items.map((item) => verseCard(item, view))),
  );
}
