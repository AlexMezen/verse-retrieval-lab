import { describe, expect, it } from 'vitest';
import { renderSweepChart } from '../../../src/core/evaluation/sweep-chart';

const point = (lambda: number, precision: number, similarity: number) => ({
  lambda,
  metrics: { 'precision@5': precision, 'intra-list similarity@5': similarity },
});

const sweep = {
  points: [point(0, 0.2, 0.25), point(0.8, 0.35, 0.35), point(1, 0.37, 0.41)],
  recommendation: { lambda: 0.8, tolerance: 0.03, baselinePrecision: 0.37, line: 'Use 0.8.' },
};

describe('renderSweepChart', () => {
  it('draws one labelled point per lambda and rings the recommended one', () => {
    const svg = renderSweepChart(sweep);

    expect(svg.match(/class="point"/g)).toHaveLength(3);
    expect(svg.match(/class="recommended"/g)).toHaveLength(1);
    expect(svg).toContain('lambda 0.8: precision@5 0.35');
    expect(svg).not.toContain('NaN');
  });

  it('draws no ring when there is no recommendation', () => {
    const none = { ...sweep, recommendation: { ...sweep.recommendation, lambda: null } };

    expect(renderSweepChart(none)).not.toContain('class="recommended"');
  });
});
