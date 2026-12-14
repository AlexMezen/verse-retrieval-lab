# Data sources

Retrieved on 2026-12-14. `data/raw/checksums.json` holds the sha256 of every file under `data/raw`, and `npm run corpus` stops if one does not match.

## Holy Algorithm Bible Topic Index and Verse Notes

- Record: https://zenodo.org/records/25138091 (DOI 10.5281/zenodo.25138091, version 1.0)
- Licence: CC BY 4.0
- Attribution: Topic data: Holy Algorithm Bible Topic Index, CC BY 4.0, https://holyalgorithm.app/data
- Files used, unchanged:

| File | Download URL | md5 published by Zenodo |
| --- | --- | --- |
| `raw/topics/topics.json` | https://zenodo.org/records/25138091/files/topics.json?download=1 | 8b66435b3fae99e8855ec922cd0ba6b4 |
| `raw/topics/topic_verses.json` | https://zenodo.org/records/25138091/files/topic_verses.json?download=1 | 8ed1861c8c6cc738ff698f8039cc5fec |
| `raw/topics/verse_meanings.json` | https://zenodo.org/records/25138091/files/verse_meanings.json?download=1 | c219b462dd84a0107e50bdd596ec5c1f |

The index has 510 topic rows that point to 408 distinct passages.

## Berean Standard Bible

- Source: https://bereanbible.com/bsb.txt (official site)
- Licence: public domain. The statement at https://berean.bible/terms.htm says the Berean Bible texts were dedicated to the public domain on 30 April 2023.
- sha256 of the downloaded file: 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96
- Stored as `raw/bsb.txt.gz` (the same bytes, compressed).

## King James Version

- Source: https://ebible.org/Scriptures/eng-kjv2006_vpl.zip, file `eng-kjv2006_vpl.txt`
- Details: https://ebible.org/find/show.php?id=eng-kjv2006
- Licence: public domain outside the United Kingdom. In the UK the text is covered by Crown letters patent, so printing or importing printed copies there needs permission.
- sha256 of the downloaded archive: 47722e465ca2aec24dd1f3dca19f83413d3703ae00e56d9655771bda6c87d6c1
- sha256 of the text file: 68c5f764bf1c204868c3eb72592035c0947f057b608c2149dbff765d8ddd86f6
- Stored as `raw/kjv.txt.gz` (the same bytes, compressed).

## How verse text is processed

`scripts/build-corpus.ts` keeps the wording as published. For the KJV it removes paragraph marks and the square brackets that mark italic words. A range such as Philippians 4:6-7 becomes one passage with the verses joined by a space. Psalm titles that the source files include in verse 1 stay there.

## Embedding model

- Model: https://huggingface.co/Xenova/all-MiniLM-L6-v2 at revision `751bff37182d3f1213fa05d7196b954e230abad9`
- Licence: Apache 2.0
- File used: `onnx/model_quantized.onnx` (`q8`, about 23 MB). It is not committed. `npm run embed` downloads it to `.cache/models`, and the demo downloads it in the browser.

The vectors under `data/` were produced from the files above with `npm run embed`. Each `*.meta.json` records the model, dtype, library version, row order and the sha256 of its binary.
