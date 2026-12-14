export const defaultRetrievalConfig = {
  candidatePoolSize: 30,
  resultSize: 5,
  lambda: 0.7,
  minRelevance: 0.185,
} as const;

export const embeddingModel = {
  modelId: 'Xenova/all-MiniLM-L6-v2',
  revision: '751bff37182d3f1213fa05d7196b954e230abad9',
  dtype: 'q8',
  dimension: 384,
  downloadSizeMegabytes: 23,
} as const;

export type EmbeddingModel = typeof embeddingModel;
