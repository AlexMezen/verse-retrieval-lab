import type { Example } from '../../../src/config/schema';
import { element, required } from './dom';

export interface SearchHandlers {
  readonly onExample: (example: Example) => void;
  readonly onSearch: (text: string) => void;
}

export interface SearchForm {
  showStatus(message: string): void;
  showProgress(loaded: number, total: number): void;
  hideProgress(): void;
}

export function mountSearchForm(
  examples: readonly Example[],
  { onExample, onSearch }: SearchHandlers,
): SearchForm {
  const form = required('#search-form', HTMLFormElement);
  const input = required('#query', HTMLInputElement);
  const chips = required('#examples', HTMLElement);
  const status = required('#model-status', HTMLElement);
  const progress = required('#model-progress', HTMLProgressElement);

  const press = (pressed?: HTMLButtonElement): void => {
    for (const chip of chips.querySelectorAll('button')) {
      chip.setAttribute('aria-pressed', String(chip === pressed));
    }
  };

  chips.replaceChildren(
    ...examples.map((example, position) => {
      const chip = element('button', { type: 'button', class: 'chip' }, example.label);
      chip.setAttribute('aria-pressed', String(position === 0));
      chip.addEventListener('click', () => {
        press(chip);
        input.value = example.query;
        onExample(example);
      });
      return chip;
    }),
  );
  input.value = examples[0]?.query ?? '';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text !== '') {
      press();
      onSearch(text);
    }
  });

  return {
    showStatus(message) {
      status.textContent = message;
    },
    showProgress(loaded, total) {
      progress.hidden = false;
      progress.max = total;
      progress.value = loaded;
      status.textContent = `Downloading the model: ${(loaded / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB`;
    },
    hideProgress() {
      progress.hidden = true;
    },
  };
}
