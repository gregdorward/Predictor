# Phase 1 — Foundations (weeks 1–4)

**Goal:** stop measuring the UK tracker as if it were traffic, and earn clicks on URLs that already rank.

**Owner:** Greg. **Exit:** query-level Search Console saved for `/fixtures/`, `/about/`, `/articles/`, and `/highest-scoring-leagues/`; titles change only when those queries say the snippet is the problem; `/highest-scoring-leagues/` refreshed and linked from the homepage body; UK tracker retargeted; the 85 noindex URLs classified; speed warnings, duplicate H1s, and single-inlink pages fixed.

## Work items

### 1.1 Scoreboard

Search Console is connected in the SE Ranking project. Use the page report and the country report. Leave Google Analytics disconnected until a later quarter needs signups.

Do not quote SE Ranking’s UK estimate of 215 visits as the baseline. The baselines are 593 Search Console clicks worldwide, about 18 of them off the homepage, and 13 UK clicks.

### 1.2 Football Tips Hub

Nine queries, 751 impressions, 0 clicks, positions about 45–76. The largest are `footballtipshub.com` (200), `football tips hub predictions` (198), `footballtipshub` (186), and `football tips hub` (145).

Nothing in the repo still uses that name. The only sister brand in code is the Ko-fi link to `xgtipping` in `src/App.js`.

Do not put “Football Tips Hub” in the homepage title. `xgtipping`, `soccer stats hub`, and `soccerstatshub` are the click engine, at positions 1–2 with CTRs of 66–84%. If the old name is still yours, the only safe home is a line on `/about/`, and only after the query report shows that page is where those impressions land. If it is not your name, ignore the impressions.

### 1.3 Snippets, after the query export

These URLs already rank and under-click. Do not edit titles until the query list for each URL is saved.

| URL | Clicks | Impressions | Avg position | CTR | Current title |
|---|---|---|---|---|---|
| `/fixtures/` | 7 | 112 | 2.7 | 6% | Upcoming Fixtures \| Soccer Stats Hub |
| `/about/` | 0 | 46 | 3.6 | 0% | About Soccer Stats Hub \| Football Stats & Predictions |
| `/articles/` | 1 | 16 | 1.6 | 6% | Football Articles & Analysis \| Soccer Stats Hub |
| `/highest-scoring-leagues/` | 9 | 89 | 53 | 10% | Highest & Lowest Scoring Football Leagues 2026/27 |

A position-2 URL with a 6% CTR usually means the query is not the title. Change the title only when the export shows that.

`goal stats hub` is a separate snippet case: position 5.1, 52 impressions, 3 clicks, CTR 5.8%. Treat it with the homepage brand titles. Do not dilute `soccer stats hub`.

### 1.4 First content refresh

`/highest-scoring-leagues/` is the only topic URL with clicks. Refresh that page so it is the obvious document for both “highest scoring leagues” and “lowest scoring leagues”.

- Keep both tables. The second table is the lowest-scoring list the tracker query needs.
- Say what “highest scoring” and “lowest scoring” mean (goals per match), and date the tables.
- Link to `/methodology/`, `/fixtureshigh/`, and `/competitions/compare/`.
- The nav in `src/seo/siteNavLinks.js` already includes the page. The homepage body does not render `buildHomepageTodayLinks`. Add a crawlable homepage link. Do not wait on `/bttsfixtures/`. That URL has 8 impressions and 0 clicks.

### 1.5 Rank tracker (SE Ranking, not code)

Keep as benchmarks: `soccer stats`, `soccer base`, `soccerstats tips`.

Add: `free xg stats`, `best xg stats predictions`, `soccer h2h stats predictions`, `edge football stats`, `highest scoring leagues`, `lowest scoring leagues`, `premier league 2026/27`, `strength rankings`, `market reliability`.

Keep one of the “football stats and predictions” duplicates. Remove the rest. All 18 ranking keywords currently land on the homepage. After the refresh, `highest scoring leagues` and `lowest scoring leagues` should be aimed at `/highest-scoring-leagues/`.

### 1.6 Noindex

The audit reports 85 pages blocked by noindex and the same 85 by nofollow. Fixture match pages are `noIndex` in `src/seo/pageMetaConfig.js` and are excluded from `src/seo/sitemapUrls.js`. Empty competition seasons, thin strength rankings, thin market-reliability, and thin league-comparison pages noindex themselves.

Classify the 85. Leave them if they are those templates. Fix the set if it includes an indexable hub, or an account URL that should not have been crawled (`/reset/`, `/cancelsubscription/`).

### 1.7 Technical notices that are worth fixing

Warnings, all speed: slow load on 3 pages, high Total Blocking Time on 1, HTML too big on 1.

Notices: 8 duplicate H1s, 4 pages with one internal inlink. Leave uncompressed JavaScript (72) and CSS too big (72) unless one of those URLs is also a warning.

Mobile is 514 of 593 clicks, so a slow mobile URL matters. It is not the critical path.

## What not to do this phase

- No homepage essay for `soccer stats`.
- No Kenya or Nigeria rank-tracker engine.
- No new article.
- No BTTS rewrite until the scoring page is done.
