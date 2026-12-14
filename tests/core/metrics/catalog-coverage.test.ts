import { describe, expect, it } from 'vitest';
import { catalogCoverage } from '../../../src/core/metrics/catalog-coverage';
import { lists } from '../../support/metrics';

describe('catalog coverage@5', () => {
  it('divides unique verses by corpus size', () => {
    expect(catalogCoverage.compute({ lists, corpusSize: 6 })).toBe(0.5);
    expect(catalogCoverage.compute({ lists, corpusSize: 0 })).toBe(0);
  });
});
