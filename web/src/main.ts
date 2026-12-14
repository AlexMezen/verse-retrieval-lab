import corpusVectorsUrl from '../../data/embeddings.f32?url';
import corpusMetaUrl from '../../data/embeddings.meta.json?url';
import exampleVectorsUrl from '../../data/examples.embeddings.f32?url';
import examplesUrl from '../../data/examples.json?url';
import examplesMetaUrl from '../../data/examples.meta.json?url';
import versesUrl from '../../data/verses.json?url';
import reportUrl from '../../reports/eval-report.json?url';
import { readVectorSet } from '../../src/adapters/binary-vectors';
import { StaticCorpus } from '../../src/adapters/static-corpus';
import { defaultRetrievalConfig, embeddingModel } from '../../src/config/defaults';
import {
  evalReportSchema,
  type Example,
  examplesSchema,
  vectorMetaSchema,
} from '../../src/config/schema';
import { BruteForceVectorIndex } from '../../src/core/vector/vector-index';
import type { AppState, Query } from './app-state';
import type { WorkerResponse } from './protocol';
import { mountComparison } from './ui/comparison-view';
import { element, required } from './ui/dom';
import { renderExposure } from './ui/exposure-chart';
import { renderMetrics } from './ui/metrics-view';
import { mountSearchForm } from './ui/search-form';
import { type EmbeddingChannel, WorkerEmbedder } from './worker-embedder';

async function download(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}: ${response.status}`);
  }
  return response;
}

const json = async (url: string): Promise<unknown> => (await download(url)).json();

async function vectors(
  binaryUrl: string,
  metaUrl: string,
  ids: readonly string[],
): Promise<ReadonlyMap<string, Float32Array>> {
  const bytes = new Uint8Array(await (await download(binaryUrl)).arrayBuffer());
  return readVectorSet(vectorMetaSchema.parse(await json(metaUrl)), bytes, {
    modelId: embeddingModel.modelId,
    dimension: embeddingModel.dimension,
    ids,
  });
}

function workerChannel(): EmbeddingChannel {
  const worker = new Worker(new URL('./embedding-worker.ts', import.meta.url), { type: 'module' });
  return {
    send: (request) => {
      worker.postMessage(request);
    },
    listen: (onResponse, onCrash) => {
      worker.addEventListener('message', (event: MessageEvent<WorkerResponse>) => {
        onResponse(event.data);
      });
      worker.addEventListener('error', () => {
        onCrash();
      });
    },
    close: () => {
      worker.terminate();
    },
  };
}

async function start(): Promise<void> {
  const corpus = StaticCorpus.fromJson(await json(versesUrl));
  const index = new BruteForceVectorIndex(
    await vectors(
      corpusVectorsUrl,
      corpusMetaUrl,
      corpus.all().map((verse) => verse.id),
    ),
  );
  const examples = examplesSchema.parse(await json(examplesUrl));
  const exampleVectors = await vectors(
    exampleVectorsUrl,
    examplesMetaUrl,
    examples.map((example) => example.id),
  );
  const queryFor = (example: Example): Query => ({
    text: example.query,
    vector: exampleVectors.get(example.id) ?? new Float32Array(embeddingModel.dimension),
  });
  const [first] = examples;
  if (!first) {
    return;
  }

  const show = mountComparison(corpus, index);
  let state: AppState = {
    query: queryFor(first),
    lambda: defaultRetrievalConfig.lambda,
    translation: 'bsb',
  };
  const update = (change: Partial<AppState>): void => {
    state = { ...state, ...change };
    show(state);
  };

  let embedder: WorkerEmbedder | undefined;
  let latest = 0;

  const form = mountSearchForm(examples, {
    onExample: (example) => {
      latest += 1;
      update({ query: queryFor(example) });
    },
    onSearch: (text) => {
      void search(text);
    },
  });

  async function search(text: string): Promise<void> {
    const request = ++latest;
    form.showStatus(embedder ? 'Searching' : 'Loading the model');
    const current = (embedder ??= new WorkerEmbedder(
      embeddingModel.modelId,
      embeddingModel.dimension,
      workerChannel(),
      (loaded, total) => {
        form.showProgress(loaded, total);
      },
    ));
    try {
      const [vector] = await current.embed([text]);
      form.hideProgress();
      form.showStatus('Model ready. Your text stays in this browser.');
      if (vector && request === latest) {
        update({ query: { text, vector } });
      }
    } catch (error) {
      current.close();
      if (embedder === current) {
        embedder = undefined;
      }
      form.hideProgress();
      form.showStatus(
        `The model could not be loaded or run. The examples above still work. ${error instanceof Error ? error.message : ''}`,
      );
    }
  }

  const slider = required('#lambda', HTMLInputElement);
  const sliderValue = required('#lambda-value', HTMLOutputElement);
  slider.value = String(state.lambda);
  sliderValue.value = String(state.lambda);
  slider.addEventListener('input', () => {
    sliderValue.value = slider.value;
    update({ lambda: Number(slider.value) });
  });
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="translation"]')) {
    radio.addEventListener('change', () => {
      update({ translation: radio.value === 'kjv' ? 'kjv' : 'bsb' });
    });
  }
  show(state);

  const report = evalReportSchema.parse(await json(reportUrl));
  renderMetrics(report);
  renderExposure(report);
}

const repositoryUrl: unknown = import.meta.env.VITE_REPO_URL;
if (typeof repositoryUrl === 'string' && repositoryUrl.startsWith('https://')) {
  const footerLine = required('#repository', HTMLParagraphElement);
  footerLine.replaceChildren(element('a', { href: repositoryUrl }, 'Source code'));
  footerLine.hidden = false;
}

start().catch((error: unknown) => {
  const alert = required('#load-error', HTMLElement);
  alert.hidden = false;
  alert.textContent = `The page data could not be loaded. ${error instanceof Error ? error.message : ''}`;
});
