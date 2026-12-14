# Evaluation report

- Corpus: 408 passages
- Eval set: 120 situations
- Model: Xenova/all-MiniLM-L6-v2 at 751bff37182d, q8
- Candidate pool: 30, results per query: 5
- Commit: 35870a1

A verse counts as accepted when the topic index lists it under one of the topics expected for the situation. These are weak labels.

## Strategies

| strategy | precision@5 | hit@5 | intra-list similarity@5 | distinct verse ratio@5 | catalog coverage@5 | exposure Gini | top-1 concentration | topic coverage@5 (compound) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cosine only | 0.3733 | 0.7833 | 0.4124 | 0.4067 | 0.598 | 0.6262 | 0.0417 | 0.475 |
| MMR (lambda 0.7) | 0.3167 | 0.775 | 0.3179 | 0.3983 | 0.5858 | 0.6456 | 0.0417 | 0.525 |

## Most returned verses

| strategy | top 5 slots | ranked first |
| --- | --- | --- |
| cosine only | Colossians 3:13 (16), Proverbs 19:20 (12), Psalm 30:2 (12) | Colossians 3:13 (5), 3 John 1:4 (3), Acts 3:19 (3) |
| MMR (lambda 0.7) | Proverbs 19:20 (20), Psalm 30:2 (16), Romans 12:18 (13) | Colossians 3:13 (5), 3 John 1:4 (3), Acts 3:19 (3) |

## Findings

- With MMR (lambda 0.7), intra-list similarity@5 falls from 0.4124 to 0.3179 (-0.0945).
- precision@5 falls from 0.3733 to 0.3167 (-0.0566).
- The precision@5 loss of 0.0566 is larger than the tolerance of 0.03.
- distinct verse ratio@5 falls from 0.4067 to 0.3983 (-0.0084).
- catalog coverage@5 falls from 0.598 to 0.5858 (-0.0122).
- exposure Gini rises from 0.6262 to 0.6456 (+0.0194).
- top-1 concentration stays at 0.0417. MMR always keeps the first cosine result, so it cannot change which verse is ranked first.
- Isaiah 41:10, cosine only: in the top 5 for 3 queries, ranked first for 2. It is not among the three most returned verses.
- Isaiah 41:10, MMR (lambda 0.7): in the top 5 for 2 queries, ranked first for 2. It is not among the three most returned verses.

## Lambda sweep

| lambda | precision@5 | hit@5 | intra-list similarity@5 | distinct verse ratio@5 | catalog coverage@5 | exposure Gini | top-1 concentration | topic coverage@5 (compound) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0.215 | 0.7 | 0.2528 | 0.4067 | 0.598 | 0.6466 | 0.0417 | 0.525 |
| 0.1 | 0.2167 | 0.6917 | 0.253 | 0.4117 | 0.6054 | 0.6416 | 0.0417 | 0.5 |
| 0.2 | 0.22 | 0.7 | 0.2533 | 0.4233 | 0.6225 | 0.6315 | 0.0417 | 0.5 |
| 0.3 | 0.2267 | 0.7167 | 0.2542 | 0.4183 | 0.6152 | 0.6385 | 0.0417 | 0.525 |
| 0.4 | 0.225 | 0.7167 | 0.2577 | 0.41 | 0.6029 | 0.6482 | 0.0417 | 0.5 |
| 0.5 | 0.245 | 0.7 | 0.2679 | 0.4017 | 0.5907 | 0.6552 | 0.0417 | 0.525 |
| 0.6 | 0.2783 | 0.7083 | 0.2874 | 0.4 | 0.5882 | 0.6536 | 0.0417 | 0.55 |
| 0.7 | 0.3167 | 0.775 | 0.3179 | 0.3983 | 0.5858 | 0.6456 | 0.0417 | 0.525 |
| 0.8 | 0.3533 | 0.7917 | 0.3523 | 0.3983 | 0.5858 | 0.6429 | 0.0417 | 0.5 |
| 0.9 | 0.3717 | 0.7833 | 0.3852 | 0.4117 | 0.6054 | 0.6274 | 0.0417 | 0.475 |
| 1 | 0.3733 | 0.7833 | 0.4124 | 0.4067 | 0.598 | 0.6262 | 0.0417 | 0.475 |

Recommended lambda 0.8: intra-list similarity 0.3523 against 0.4124 for cosine, precision@5 0.3533, keeping precision@5 within 0.03 of the cosine baseline (0.3733).
