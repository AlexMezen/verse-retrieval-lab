# Deviations from PLAN.md

## Data

- The npm package `bible-verse-topics` is not in the npm registry (checked on 2026-12-14). The three topic files come from the Zenodo record instead and are stored unchanged under `data/raw/topics`. Reference parsing and OSIS conversion are written in `src/core/reference`.
- The plan speaks of about 510 passages. The 510 rows point to 408 distinct passages, so the corpus has 408.
- Both full Bible text files are committed, compressed, under `data/raw` (about 2.6 MB). This keeps `npm run corpus` offline and reproducible even if the publishers update their files.

## Tooling

- TypeScript 6.0 instead of 7, because typescript-eslint does not support 7 yet.
- Vite 7.3 instead of 8, because npm 9 and 10 fail while resolving an optional peer dependency of Vite 8. Vitest 4.1 instead of 5, because Vitest 5 does not run on Node 20.
- ESLint has a small local rule that rejects code comments.
