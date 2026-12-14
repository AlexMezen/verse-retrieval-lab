export interface Book {
  readonly name: string;
  readonly osis: string;
  readonly vplCode: string;
}

const table = `
Genesis|Gen|GEN
Exodus|Exod|EXO
Leviticus|Lev|LEV
Numbers|Num|NUM
Deuteronomy|Deut|DEU
Joshua|Josh|JOS
Judges|Judg|JDG
Ruth|Ruth|RUT
1 Samuel|1Sam|1SA
2 Samuel|2Sam|2SA
1 Kings|1Kgs|1KI
2 Kings|2Kgs|2KI
1 Chronicles|1Chr|1CH
2 Chronicles|2Chr|2CH
Ezra|Ezra|EZR
Nehemiah|Neh|NEH
Esther|Esth|EST
Job|Job|JOB
Psalm|Ps|PSA
Proverbs|Prov|PRO
Ecclesiastes|Eccl|ECC
Song of Solomon|Song|SOL
Isaiah|Isa|ISA
Jeremiah|Jer|JER
Lamentations|Lam|LAM
Ezekiel|Ezek|EZE
Daniel|Dan|DAN
Hosea|Hos|HOS
Joel|Joel|JOE
Amos|Amos|AMO
Obadiah|Obad|OBA
Jonah|Jonah|JON
Micah|Mic|MIC
Nahum|Nah|NAH
Habakkuk|Hab|HAB
Zephaniah|Zeph|ZEP
Haggai|Hag|HAG
Zechariah|Zech|ZEC
Malachi|Mal|MAL
Matthew|Matt|MAT
Mark|Mark|MAR
Luke|Luke|LUK
John|John|JOH
Acts|Acts|ACT
Romans|Rom|ROM
1 Corinthians|1Cor|1CO
2 Corinthians|2Cor|2CO
Galatians|Gal|GAL
Ephesians|Eph|EPH
Philippians|Phil|PHI
Colossians|Col|COL
1 Thessalonians|1Thess|1TH
2 Thessalonians|2Thess|2TH
1 Timothy|1Tim|1TI
2 Timothy|2Tim|2TI
Titus|Titus|TIT
Philemon|Phlm|PHM
Hebrews|Heb|HEB
James|Jas|JAM
1 Peter|1Pet|1PE
2 Peter|2Pet|2PE
1 John|1John|1JO
2 John|2John|2JO
3 John|3John|3JO
Jude|Jude|JUD
Revelation|Rev|REV
`;

export const books: readonly Book[] = table
  .trim()
  .split('\n')
  .map((line) => {
    const [name = '', osis = '', vplCode = ''] = line.split('|');
    return { name, osis, vplCode };
  });

const aliases = new Map([['psalms', 'psalm']]);
const byName = new Map(books.map((book) => [book.name.toLowerCase(), book]));
const byVplCode = new Map(books.map((book) => [book.vplCode, book]));

export function findBook(name: string): Book | undefined {
  const key = name.toLowerCase();
  return byName.get(aliases.get(key) ?? key);
}

export function findBookByVplCode(code: string): Book | undefined {
  return byVplCode.get(code);
}
