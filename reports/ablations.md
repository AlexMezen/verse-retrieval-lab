# Ablations

## Document composer

textOnly embeds the verse text. textAndMeaning appends the plain-English note where one exists (58 of 408 passages).

| variant | precision@5 | hit@5 | intra-list similarity@5 | distinct verse ratio@5 | catalog coverage@5 | exposure Gini | top-1 concentration | topic coverage@5 (compound) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| textOnly, cosine only | 0.3733 | 0.7833 | 0.4124 | 0.4067 | 0.598 | 0.6262 | 0.0417 | 0.475 |
| textOnly, MMR (lambda 0.7) | 0.3167 | 0.775 | 0.3179 | 0.3983 | 0.5858 | 0.6456 | 0.0417 | 0.525 |
| textAndMeaning, cosine only | 0.3617 | 0.7417 | 0.4066 | 0.4083 | 0.6005 | 0.6264 | 0.0333 | 0.475 |
| textAndMeaning, MMR (lambda 0.7) | 0.33 | 0.7667 | 0.317 | 0.405 | 0.5956 | 0.6456 | 0.0333 | 0.5 |

| variant | most returned verses |
| --- | --- |
| textOnly, cosine only | Colossians 3:13 (16), Proverbs 19:20 (12), Psalm 30:2 (12) |
| textOnly, MMR (lambda 0.7) | Proverbs 19:20 (20), Psalm 30:2 (16), Romans 12:18 (13) |
| textAndMeaning, cosine only | Proverbs 19:20 (14), Psalm 30:2 (14), Ephesians 5:15-16 (10) |
| textAndMeaning, MMR (lambda 0.7) | Proverbs 19:20 (25), Psalm 30:2 (20), Romans 12:18 (11) |

## Candidate pool size

Cosine only is not listed because its top 5 does not depend on the pool size.

| variant | precision@5 | hit@5 | intra-list similarity@5 | distinct verse ratio@5 | catalog coverage@5 | exposure Gini | top-1 concentration | topic coverage@5 (compound) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MMR (lambda 0.7), pool 10 | 0.3333 | 0.7833 | 0.3515 | 0.41 | 0.6029 | 0.6322 | 0.0417 | 0.5 |
| MMR (lambda 0.7), pool 20 | 0.32 | 0.7833 | 0.3259 | 0.405 | 0.5956 | 0.6392 | 0.0417 | 0.525 |
| MMR (lambda 0.7), pool 30 | 0.3167 | 0.775 | 0.3179 | 0.3983 | 0.5858 | 0.6456 | 0.0417 | 0.525 |
| MMR (lambda 0.7), pool 50 | 0.3167 | 0.775 | 0.3113 | 0.4017 | 0.5907 | 0.6446 | 0.0417 | 0.55 |
