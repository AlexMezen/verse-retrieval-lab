import { z } from 'zod';
import { corpusSchema, meaningRowsSchema, topicVerseRowsSchema } from '../src/config/schema';
import { parseBsbText, parseKjvVpl } from '../src/core/corpus/bible-formats';
import { BibleText } from '../src/core/corpus/bible-text';
import { buildCorpus } from '../src/core/corpus/corpus-builder';
import { InvalidDataError } from '../src/domain/errors';
import { readBytes, readGzipText, readJson, sha256, toJsonFile, writeOutput } from './lib/files';

async function verifyChecksums(): Promise<void> {
  const expected = z
    .record(z.string(), z.string())
    .parse(await readJson('data/raw/checksums.json'));
  for (const [file, checksum] of Object.entries(expected)) {
    const actual = sha256(await readBytes(`data/raw/${file}`));
    if (actual !== checksum) {
      throw new InvalidDataError(`Checksum mismatch for data/raw/${file}: got ${actual}`);
    }
  }
}

await verifyChecksums();

const topicRows = topicVerseRowsSchema.parse(await readJson('data/raw/topics/topic_verses.json'));
const meaningRows = meaningRowsSchema.parse(await readJson('data/raw/topics/verse_meanings.json'));

const verses = corpusSchema.parse(
  buildCorpus({
    topicRows,
    meaningRows,
    bibles: [
      new BibleText('bsb', parseBsbText(await readGzipText('data/raw/bsb.txt.gz'))),
      new BibleText('kjv', parseKjvVpl(await readGzipText('data/raw/kjv.txt.gz'))),
    ],
  }),
);

await writeOutput('data/verses.json', toJsonFile(verses));

console.log(
  [
    `topic rows: ${topicRows.length}`,
    `unique passages: ${verses.length}`,
    `passages with a verse note: ${verses.filter((verse) => verse.meaning).length} of ${meaningRows.length} notes`,
  ].join('\n'),
);
