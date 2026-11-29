# Phase 2 implementation, 29 Nov 2026

The scoring and xG cluster is linked. No new articles, no new competition pages, and no BTTS rewrite.

## Links

`/highest-scoring-leagues/` and `/fixtureshigh/` both link to:

- `/methodology/`
- `/articles/how-we-predict-a-game/`
- `/articles/non-penalty-xg-predictions/`
- `/articles/home-advantage-by-league-2026-27/`
- `/articles/soccer-stats-hub-backtest-autumn-2026/`
- `/competition/champions-league/`

The scoring page also links to `/fixtureshigh/` and `/competitions/compare/`. The goals hub links back to the scoring page. The comparison page links to the same xG and Champions League URLs. Those four articles link back to the scoring page. The Champions League hub links to the scoring page and to `/fixtureshigh/`.

## Schema

`/highest-scoring-leagues/` now emits a Dataset (goals per match, Over 2.5, Under 2.5, dated) plus the FAQ markup already added in Phase 1. The comparison page and the articles already had their own schema. Nothing was added sitewide.

## Not changed

The UK rank tracker still has the old head-term list. Retargeting it is a change inside SE Ranking, and it is what makes the Phase 2 exit check readable. The exit itself, four tracked keywords landing off the homepage, waits on Google.
