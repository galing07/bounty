# Token Radar — the best token launch radar

[![make.fun bounty](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01) [![rank](https://make.fun/badge/token-radar-01/galing07/bounty/rank.svg)](https://make.fun/bounty/token-radar-01) [![reward](https://make.fun/badge/token-radar-01/galing07/bounty/reward.svg)](https://make.fun/bounty/token-radar-01)

Which pre-token protocol is worth farming next? This entry ranks 198
protocols that record no token on DefiLlama (snapshot 2026-11-14) by an
implied value computed from the snapshot's own figures, and gives each one a
concrete farm plan.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

`main.ts` (Node 22, standard library only) reads the sealed snapshot, writes
`board.json` (the ranked board), `data.js` (the dashboard's data), copies
`dashboard/` and `screenshots/` into the output, and writes `dossier.json`
with the vendored make.fun library. The run is deterministic: the same
snapshot bytes always write the same output bytes.

## The model (radar-2)

```
implied = round( tvl_usd × 0.20 × growth × age × category )
growth   = 1 + clamp(change_7d, -50, 100) / 100 × 0.6
age      = 0.70 + min(age_days, 1095) / 1095 × 0.50   (age unknown: 365 days)
category = 0.90 + 0.30 × (pre-token share of its category, from this snapshot)
```

TVL is the value already entrusted to the protocol. Seven-day growth is
momentum. Age is the time since first listing — value already waited for.
The category factor comes from the snapshot's own aggregates: categories
where most protocols still record no token score above 1. No protocol name
is special-cased. The board ranks only protocols that record no token, and
applies the watchlist's own exclusion to the whole board: no wrapped, staked
or bridged product of a token that already trades, no exchange, no versioned
pool. That is why the board holds 198 rows, not 200 — the strict pool holds
158 early rows plus the 40 watchlist protocols. Protocols whose token already
trades are shown separately in the Live view, with their market caps.

Implied values are this entry's own claims, not make.fun's, and not a
prediction that a token will launch, when, or at what price.

## The dashboard

`dashboard/` is a static dark-themed page with no network use: a sortable
board (rank, protocol, category, chains, TVL, 7d change, age, implied value),
filters (category, chain, text search, minimum TVL, watchlist-only), a detail
view for every protocol (model breakdown, farm plan), a Live-token reference
list, and a Methodology section. `screenshots/` holds three real renders of
it: the board, a protocol detail, and a filtered view.

## License

MIT — see LICENSE.
