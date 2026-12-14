import { describe, expect, it } from 'vitest';
import { isAccepted } from '../../../src/core/metrics/metric';
import { compound, single, verses } from '../../support/metrics';

describe('isAccepted', () => {
  it('accepts a verse listed under any expected topic', () => {
    expect(isAccepted(verses.d, single)).toBe(true);
    expect(isAccepted(verses.c, compound)).toBe(true);
    expect(isAccepted(verses.b, single)).toBe(false);
  });
});
