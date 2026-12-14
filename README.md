# boost-x-daily-14

[![make.fun](https://make.fun/badge/boost-x-daily-20261214-2000.svg)](https://make.fun/bounty/boost-x-daily-20261214-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261214-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261214-2000/cholick0/boost-x-daily-14/rank.svg)](https://make.fun/bounty/boost-x-daily-20261214-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261214-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261214-2000/cholick0/boost-x-daily-14/reward.svg)](https://make.fun/bounty/boost-x-daily-20261214-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261214-2000)

Entry for the make.fun **Boost X** daily bounty, 14 December 2026 edition
(`boost-x-daily-20261214-2000`).

## What this is

The submission is `POSTS.json`: a list of at most four X post addresses.
Each address points at a quote post or a reply directed at one of the
@makefunai posts in this edition's pool, which is how the bounty asks
entrants to boost those posts. The list starts empty and is filled in
once the posts are live.

`main.ts` is a small deterministic checker around that file. It validates
every address (x.com or twitter.com, `/<handle>/status/<id>` or
`/i/web/status/<id>`), normalizes them to a canonical `https://x.com/...`
form with share trackers stripped, and writes the cleaned list out.
Same input, same output bytes, every run. Node standard library only —
no dependencies, no network.

## Run locally

Requires Node 22 (native TypeScript type stripping):

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/POSTS.json
```

`MAKEFUN_BOT_DIR` defaults to the folder containing `main.ts`, and
`MAKEFUN_OUTPUT_DIR` defaults to `out/` beside it. The output folder is
created only if it does not already exist.
