import { describe, expect, it } from 'vitest';
import { metricRegistry } from '../../../src/core/metrics/metric-registry';
import { compound, index, lists, verses } from '../../support/metrics';

describe('metric registry', () => {
  it('has unique names', () => {
    const names = metricRegistry.map((metric) => metric.name);

    expect(new Set(names).size).toBe(names.length);
  });

  it.each(metricRegistry.map((metric) => [metric.name, metric] as const))(
    '%s follows the metric contract',
    (_, metric) => {
      const value =
        metric.scope === 'query'
          ? metric.compute({ verses: [verses.a, verses.b], evalCase: compound, index })
          : metric.compute({ lists, corpusSize: 6 });

      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
      expect(['higher-is-better', 'lower-is-better']).toContain(metric.direction);
    },
  );
});
