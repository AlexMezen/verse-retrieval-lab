import { describe, expect, it } from 'vitest';
import { defaultRetrievalConfig } from '../../src/config/defaults';

describe('default retrieval config', () => {
  it('asks for fewer results than it considers candidates', () => {
    expect(defaultRetrievalConfig.resultSize).toBeLessThan(
      defaultRetrievalConfig.candidatePoolSize,
    );
  });
});
