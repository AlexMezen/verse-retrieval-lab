import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(path, 'utf8');
const readme = read('README.md');
const report = read('reports/eval-report.md');

describe('README', () => {
  it('quotes the strategy table exactly as the report has it', () => {
    const table = /## Strategies\n\n([\s\S]*?)\n\n## /.exec(report)?.[1];

    expect(table).toContain('cosine only');
    expect(readme).toContain(table);
  });

  it('quotes the recommendation line of the sweep', () => {
    const line = /^Recommended lambda .*$|^No lambda .*$/m.exec(report)?.[0];

    expect(line).toBeDefined();
    expect(readme).toContain(line);
  });

  it('carries the required attribution and no dashes', () => {
    const attribution =
      'Topic data: Holy Algorithm Bible Topic Index, CC BY 4.0, https://holyalgorithm.app/data';

    expect(readme).toContain(attribution);
    expect(read('NOTICE.md')).toContain(attribution);
    expect(readme).not.toMatch(/[\u2013\u2014]/);
  });
});
