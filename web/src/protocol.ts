export interface EmbedRequest {
  readonly id: number;
  readonly texts: readonly string[];
}

export type WorkerResponse =
  | { readonly type: 'progress'; readonly loaded: number; readonly total: number }
  | {
      readonly type: 'vectors';
      readonly id: number;
      readonly modelId: string;
      readonly dimension: number;
      readonly vectors: readonly Float32Array[];
    }
  | { readonly type: 'failure'; readonly id: number; readonly message: string };
