# Phase 2 — Build (weeks 5–8)

**Goal:** a scoring and xG cluster whose URLs, not the homepage, collect the non-brand clicks.

**Owner:** Greg. **Depends on:** Phase 1 refresh of `/highest-scoring-leagues/` and the retargeted tracker. **Exit:** at least four tracked keywords land on a URL other than the homepage, and the scoring page links to an xG article and to methodology.

## Work items

### 2.1 Cluster

Pillar: `/highest-scoring-leagues/`.

Spokes that already exist:

- `/fixtureshigh/` for Over 2.5 and high-scoring fixtures.
- `/competitions/compare/` for league-to-league rates.
- `/bttsfixtures/` later. Search Console gives it 8 impressions and 0 clicks, so it is not the lead spoke.
- Articles: `non-penalty-xg-predictions`, `how-we-predict-a-game`, `home-advantage-by-league-2026-27`, `soccer-stats-hub-backtest-autumn-2026`.

Competition hubs are already indexed. Several sit at positions 2–8 on 1–10 impressions. Do not write new competition pages this quarter. Link the hubs that already rank. Start with `/competition/champions-league/` (10 impressions, position 5.6, 0 clicks).

### 2.2 Internal links

From the pillar and `/fixtureshigh/`, link to:

- `/methodology/`
- `/articles/how-we-predict-a-game/`
- `/articles/non-penalty-xg-predictions/`
- `/articles/home-advantage-by-league-2026-27/`
- `/articles/soccer-stats-hub-backtest-autumn-2026/`

Author and methodology config already live in `src/seo/authorConfig.js` and `pages/methodology.js`.

### 2.3 Schema

Schema on this cluster only. Reuse the JSON-LD already emitted from `pages/_document.js` and the page-level `JsonLd` components. Add FAQ or dataset markup on the pillar if the refresh does not already expose it. No sitewide schema project.

### 2.4 Out of scope

`soccer stats` is position 64 in the UK tracker and position 102 with 24 impressions in Search Console. Domain trust is 17. The UK peer set is soccerbasescout.com (trust 42, ~448 estimated visits), soccerstats.info (trust 74, ~143), progressivebetting.co.uk (trust 28, ~105), and h2hfacts.com (trust 40, ~75). A head-term win is not a 90-day target. Do not commission a homepage essay for it.

## Phase-end check

In the retargeted UK tracker, at least four keywords have a landing URL that is not the homepage. The scoring page links to methodology and to one xG article.
