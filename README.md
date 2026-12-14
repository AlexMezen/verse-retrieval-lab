# verse-retrieval-lab

This is a small retrieval experiment over the verses in the Holy Algorithm Bible Topic Index. You describe a situation, and it picks five passages in two ways: by cosine similarity alone, and by cosine similarity followed by Maximal Marginal Relevance (MMR) re-ranking. An evaluation harness measures both, and the text shown always comes from the corpus by verse ID. You can try the demo at https://alexmezen.github.io/verse-retrieval-lab/ or run it locally with `npm run dev`. The short version of the result: MMR makes each list of five less repetitive, costs some precision, and does nothing for the spread of verses across different questions.

It is an independent project. It is not affiliated with or endorsed by Holy Algorithm.

## The problem

I started from two observations about the public content, checked on 14 December 2026.

1. In the topic index, Isaiah 41:10 is listed under 7 of the 29 topics, more than any other verse. The next one, Joshua 1:9, is under 5. You can count this in [the published data](https://holyalgorithm.app/data).
2. The page [Bible verses for surgery](https://holyalgorithm.app/bible-verses-for-surgery) shows 7 verses, and 3 of them (Isaiah 41:10, Philippians 4:6-7, Isaiah 26:3) also appear on [Bible verses about anxiety](https://holyalgorithm.app/bible-verses-about-anxiety).

My idea was that re-ranking candidates with MMR would give people verses with different angles instead of near duplicates, and that this should be measured before anyone believes it.

## What this repo does

1. Embeds the situation with `all-MiniLM-L6-v2` (quantized, 384 dimensions), in Node or in the browser.
2. Takes the 30 closest of 408 passages by cosine similarity.
3. Keeps the top 5 as they are, or re-ranks them with MMR.
4. Looks the chosen IDs up in the corpus and checks the text against it.
5. Returns "no confident match" when even the closest passage is too far away.

## Results

120 situations, 408 passages. These tables are copied from [`reports/eval-report.md`](reports/eval-report.md), and a test fails if they drift apart.

| strategy | precision@5 | hit@5 | intra-list similarity@5 | distinct verse ratio@5 | catalog coverage@5 | exposure Gini | top-1 concentration | topic coverage@5 (compound) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cosine only | 0.3733 | 0.7833 | 0.4124 | 0.4067 | 0.598 | 0.6262 | 0.0417 | 0.475 |
| MMR (lambda 0.7) | 0.3167 | 0.775 | 0.3179 | 0.3983 | 0.5858 | 0.6456 | 0.0417 | 0.525 |

For intra-list similarity, exposure Gini and top-1 concentration, lower is better. For the rest, higher is better.

What I found:

- Within one list, MMR works as intended. Intra-list similarity falls from 0.4124 to 0.3179.
- At lambda 0.7 it costs 0.0566 of precision@5, which is more than the 0.03 I had set as the limit.
- Across questions it does not help. Exposure Gini rises from 0.6262 to 0.6456, and the distinct verse ratio and catalog coverage both dip slightly. Top-1 concentration cannot change, because MMR always keeps the first cosine result.
- Coverage of both topics in compound situations improves from 0.475 to 0.525. That is 20 cases, so I would not lean on it.
- Isaiah 41:10 is not a problem for this retriever. With cosine alone it is in the top five for 3 of 120 situations. The most returned verse is Colossians 3:13, with 16.

So the data supports only part of my starting idea. The concentration on Isaiah 41:10 comes from how the topic lists were curated. Plain embedding retrieval over the unique passages does not reproduce it, since each passage is in the index once no matter how many topics list it.

![Precision at 5 against intra-list similarity for each MMR lambda](reports/sweep.svg)

Recommended lambda 0.8: intra-list similarity 0.3523 against 0.4124 for cosine, precision@5 0.3533, keeping precision@5 within 0.03 of the cosine baseline (0.3733).

The demo and CLI still default to 0.7, the value I fixed before measuring. Sweep data is in [`reports/sweep.csv`](reports/sweep.csv). Two ablations are in [`reports/ablations.md`](reports/ablations.md): appending the plain-English verse note to the embedded text (only 58 passages have one, and the effect is small), and candidate pools of 10, 20, 30 and 50.

### How the eval set was made

The 120 situations are in [`data/eval/situations.jsonl`](data/eval/situations.jsonl). Each of the 29 topics has at least three single-topic cases, and 20 cases combine two topics. I drafted them with an LLM assistant before the first retrieval run and did not change them afterwards. They are not an official Holy Algorithm test, and no independent person has reviewed the labels.

A verse counts as accepted if the index lists it under one of the expected topics. Topic names are never part of the embedded documents, because that would leak the labels into the vectors.

## How faithfulness is enforced

The retriever only ever handles verse IDs and vectors. Text is added at the end, by looking each ID up in `data/verses.json`; an unknown ID throws. A guard then compares every rendered string with the corpus text for that ID and translation, and the web page runs it again before drawing.

There is no LLM in the pipeline today. For the day there is one, the `VerseSelector` port lets a model return IDs only, and `validateSelection` rejects any ID that is not in the corpus. A test uses a fake selector that invents "Hez.3.16" and checks that it never reaches the output.

The text itself comes from public domain files (see [`data/SOURCES.md`](data/SOURCES.md)), and `npm run corpus` stops if a source file does not match its checksum.

## Run it locally

You need Node 20.19 or newer.

```bash
npm ci
npm run verify
npm run dev
npm run query -- "I am afraid before surgery"
npm run query -- "my dad died last week" --strategy mmr --lambda 0.8 --translation kjv
```

`npm run verify` runs lint, type checks, tests and confirms that the committed reports match the code and data. It needs no network. The first `npm run query` downloads the model (about 23 MB) into `.cache/`.

To rebuild the artifacts:

```bash
npm run corpus
npm run embed
npm run eval
npm run sweep
```

To build the static site under a subpath, in PowerShell:

```powershell
$env:BASE_PATH = '/verse-retrieval-lab/'; npm run build
```

Set `VITE_REPO_URL` as well if you want a source code link in the footer. The demo's example buttons use precomputed vectors. Searching your own text makes the browser download the model and a WebAssembly runtime (about 27 MB before compression). Queries stay in the browser.

## Limits

- The labels are weak. A verse can fit a situation well and still count as wrong because the index files it elsewhere, so read precision@5 as a comparison between strategies.
- The corpus is small: 408 passages.
- One embedding model, a general-purpose English one.
- Search is brute force, which is fine at this size.
- Nobody has judged the results by hand.
- No LLM is in the loop yet.
- The "no confident match" threshold (0.185) is crude. It rejects none of the 120 eval situations and catches only some nonsense. "lorem ipsum dolor sit amet" scores 0.31 and gets through, while the weakest real situation scores 0.188.
- Query vectors from the browser and from Node differed by less than 1e-7 per component on the four demo queries, with the same weights and dtype. I did not test other browsers or machines.

## Next steps

- Try a penalty for verses that are already shown often across different questions. MMR cannot do that, and it is the part of the original problem that is still open.
- Split compound situations into parts and retrieve for each.
- A tone and severity layer for acute situations such as grief or crisis. This needs care and review by people who know pastoral context, so I left it out.
- LLM-drafted verse notes with human editing.
- Hybrid lexical and dense retrieval.
- A proper human-labelled eval set.
- An out-of-scope test with the `not_in_bible` and `nonexistent_reference` parts of the Bible Accuracy Set.
- Surfaces beyond this demo, such as an MCP server or an app inside a chat product.

## Data attribution and licences

Topic data: Holy Algorithm Bible Topic Index, CC BY 4.0, https://holyalgorithm.app/data

Bible text: Berean Standard Bible (public domain) and King James Version (public domain outside the United Kingdom).

The code is under the MIT licence. Files under `data/` keep their original licences, listed in [`DATA-LICENSE.md`](DATA-LICENSE.md). Where I departed from the original plan is recorded in [`DEVIATIONS.md`](DEVIATIONS.md).
