import { IdentityReranker } from './identity-reranker';
import { MmrReranker } from './mmr-reranker';
import type { Reranker } from './reranker';

export const strategyNames = ['cosine', 'mmr'] as const;

export type StrategyName = (typeof strategyNames)[number];

const factories: Readonly<Record<StrategyName, (lambda: number) => Reranker>> = {
  cosine: () => new IdentityReranker(),
  mmr: (lambda) => new MmrReranker(lambda),
};

export const createReranker = (strategy: StrategyName, lambda: number): Reranker =>
  factories[strategy](lambda);
