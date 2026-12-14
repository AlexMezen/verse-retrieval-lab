import type { EvalCase } from '../../src/core/evaluation/eval-case';
import { indexOf, verse } from './fixtures';

export const verses = {
  a: verse('a', ['fear']),
  b: verse('b', ['peace']),
  c: verse('c', ['anger']),
  d: verse('d', ['fear', 'peace']),
};

export const index = indexOf({ a: [1, 0], b: [0, 1], c: [1, 0], d: [0, 1] });

export const single: EvalCase = {
  id: 's',
  query: 'single',
  topics: ['fear'],
  kind: 'single',
  style: 'indirect',
};

export const compound: EvalCase = {
  id: 'c',
  query: 'compound',
  topics: ['anger', 'peace'],
  kind: 'compound',
  style: 'emotional',
};

export const lists = [
  ['a', 'b'],
  ['a', 'c'],
  ['b', 'a'],
  ['c', 'a'],
];
