import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseEvalCases } from '../../../src/core/evaluation/eval-case';
import { InvalidDataError } from '../../../src/domain/errors';

const line = JSON.stringify({
  id: 'sit-001',
  query: 'I cannot sleep',
  topics: ['anxiety'],
  kind: 'single',
  style: 'indirect',
});

describe('parseEvalCases', () => {
  it('reads one case per line and ignores blank lines', () => {
    expect(parseEvalCases(`${line}\n\n`)).toHaveLength(1);
  });

  it.each([
    ['broken JSON', '{'],
    ['a missing field', '{"id":"x"}'],
    ['an unknown field', line.replace('"kind"', '"extra":1,"kind"')],
    ['a compound case with one topic', line.replace('single', 'compound')],
  ])('rejects %s', (_, broken) => {
    expect(() => parseEvalCases(broken)).toThrow(InvalidDataError);
  });

  it('rejects duplicate ids', () => {
    expect(() => parseEvalCases(`${line}\n${line}`)).toThrow(InvalidDataError);
  });

  it('accepts the committed set with at least three cases per topic', () => {
    const cases = parseEvalCases(readFileSync('data/eval/situations.jsonl', 'utf8'));
    const perTopic = new Map<string, number>();
    for (const entry of cases.filter((candidate) => candidate.kind === 'single')) {
      for (const topic of entry.topics) {
        perTopic.set(topic, (perTopic.get(topic) ?? 0) + 1);
      }
    }

    expect(cases).toHaveLength(120);
    expect(cases.filter((entry) => entry.kind === 'compound')).toHaveLength(20);
    expect(perTopic.size).toBe(29);
    expect(Math.min(...perTopic.values())).toBeGreaterThanOrEqual(3);
  });
});
