import { retrievalConfigSchema } from '../../config/schema';
import { InvalidConfigError } from '../../domain/errors';
import { type PipelineDependencies, RetrievalPipeline } from './pipeline';

export function createPipeline(dependencies: PipelineDependencies): RetrievalPipeline {
  const config = retrievalConfigSchema.safeParse(dependencies.config);
  if (!config.success) {
    throw new InvalidConfigError(config.error.issues.map((issue) => issue.message).join('; '));
  }
  return new RetrievalPipeline({ ...dependencies, config: config.data });
}
