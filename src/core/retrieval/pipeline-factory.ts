import { type RetrievalConfig, retrievalConfigSchema } from '../../config/schema';
import { InvalidConfigError } from '../../domain/errors';
import {
  type PipelineDependencies,
  type RankingDependencies,
  RetrievalPipeline,
  VectorPipeline,
} from './pipeline';

function validConfig(candidate: RetrievalConfig): RetrievalConfig {
  const config = retrievalConfigSchema.safeParse(candidate);
  if (!config.success) {
    throw new InvalidConfigError(config.error.issues.map((issue) => issue.message).join('; '));
  }
  return config.data;
}

export function createPipeline(dependencies: PipelineDependencies): RetrievalPipeline {
  return new RetrievalPipeline({ ...dependencies, config: validConfig(dependencies.config) });
}

export function createVectorPipeline(dependencies: RankingDependencies): VectorPipeline {
  return new VectorPipeline({ ...dependencies, config: validConfig(dependencies.config) });
}
