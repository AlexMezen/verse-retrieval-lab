import { evalCaseSchema } from '../../config/schema';
import { InvalidDataError } from '../../domain/errors';

export interface EvalCase {
  readonly id: string;
  readonly query: string;
  readonly topics: readonly string[];
  readonly kind: 'single' | 'compound';
  readonly style: 'direct' | 'indirect' | 'emotional';
}

export function parseEvalCases(jsonl: string): readonly EvalCase[] {
  const cases = jsonl
    .split(/\r?\n/)
    .flatMap((line, index) => (line.trim() === '' ? [] : [parseLine(line, index + 1)]));
  if (new Set(cases.map((entry) => entry.id)).size !== cases.length) {
    throw new InvalidDataError('Eval set contains duplicate ids');
  }
  return cases;
}

function parseLine(line: string, lineNumber: number): EvalCase {
  try {
    return evalCaseSchema.parse(JSON.parse(line));
  } catch (cause) {
    throw new InvalidDataError(`Invalid eval case on line ${lineNumber}`, { cause });
  }
}
