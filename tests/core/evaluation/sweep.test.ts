import { describe, expect, it } from 'vitest';
import { recommend, runSweep, sweepLambdas } from '../../../src/core/evaluation/sweep';
import { config, index, set } from '../../support/evaluation';

const point = (lambda: number, precision: number, similarity: number) => ({
  lambda,
  metrics: { 'precision@5': precision, 'intra-list similarity@5': similarity },
});

const baseline = { 'precision@5': 0.5, 'intra-list similarity@5': 0.6 };

describe('recommend', () => {
  it('takes the most diverse lambda inside the precision tolerance', () => {
    const points = [point(0.3, 0.4, 0.2), point(0.5, 0.47, 0.4), point(0.9, 0.5, 0.55)];

    const result = recommend(points, baseline, 0.03);

    expect(result.lambda).toBe(0.5);
    expect(result.line).toContain('Recommended lambda 0.5');
  });

  it('prefers the higher lambda on a tie', () => {
    const points = [point(0.5, 0.5, 0.4), point(0.6, 0.5, 0.4)];

    expect(recommend(points, baseline, 0.03).lambda).toBe(0.6);
  });

  it('says so when nothing qualifies', () => {
    const result = recommend([point(0.5, 0.2, 0.1), point(1, 0.5, 0.6)], baseline, 0.03);

    expect(result.lambda).toBeNull();
    expect(result.line).toContain('No lambda');
  });
});

describe('runSweep', () => {
  it('measures every lambda', () => {
    const sweep = runSweep(set, index, config, 0.03);

    expect(sweep.points.map((entry) => entry.lambda)).toEqual([...sweepLambdas]);
    expect(sweep.points[0]?.metrics['precision@5']).toBe(1);
  });
});
