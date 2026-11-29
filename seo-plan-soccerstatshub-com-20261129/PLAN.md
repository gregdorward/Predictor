# SEO Plan: soccerstatshub.com

> Plan dated 2026-11-29 · Horizon: 90 days · Business type: publisher · Rank tracking: Google United Kingdom · Traffic source: Google Search Console, all countries

## Where you are

Two pictures, and they disagree. The UK rank tracker describes a homepage stuck on page 5–9 for generic head terms. Search Console describes a small brand site whose clicks happen on mobile, mostly in Africa, on the homepage.

Search Console, web search, 29 Oct–28 Nov 2026, compared with 28 Sep–28 Oct:

- Clicks: **593** (up 32). Impressions: **3.9k** (up 234). CTR: **15.2%**. Average position: **73.9**.
- Named queries add up to 389 clicks. About 204 clicks sit on queries Google does not reveal.
- Homepage: **580 clicks**, 3,747 impressions, average position 75.
- Off the homepage, only two URLs have more than one click: `/highest-scoring-leagues/` (9 clicks, 89 impressions, position 53, CTR 10%) and `/fixtures/` (7 clicks, 112 impressions, position 2.7, CTR 6%).
- `/articles/` and `/competitions/` have 1 click each. `/bttsfixtures/` has 0 clicks and 8 impressions. `/about/` has 0 clicks and 46 impressions at position 3.6.
- Named brand clicks are about 216: `xgtipping` 112 at position 2.0 (CTR 68%), `soccer stats hub` 46 at position 1.0, `soccerstatshub` 42 at position 1.0, plus smaller “stats hub” variants.
- Non-brand clicks that show a query are about 173. The largest are `edge football stats` (11), `soccer h2h stats predictions` (8), `best xg stats predictions` (6), `1x2stats soccer` (6), `free xg stats` (5). `soccer stats` is 4 clicks and 24 impressions at position 102.
- Nine “tips hub” / “tipshub” queries: **751 impressions, 0 clicks**, positions roughly 45–76. The repo does not still say Football Tips Hub.
- Countries by clicks: Kenya 192 (was 137), Nigeria 57 (was 75), Uganda 28, Ghana 25, Italy 23, South Africa 20, Côte d’Ivoire 17, Tanzania 16, Romania 14, United Kingdom **13 clicks from 397 impressions, CTR 3.3%** (was 22 from 318), United States 12 from 236.
- Devices: mobile 514 clicks (CTR 20%), desktop 72 clicks from 1,352 impressions (CTR 5.3%).

UK rank tracker, checked 29 Nov 2026:

- 20 keywords, average position **71**, top 30: **0**, top 100: **18**, search visibility **0%**, traffic forecast **0**.
- Every ranking URL is `https://www.soccerstatshub.com/`. `lowest scoring leagues` and `both team to score stats` do not rank.
- Best positions: `soccerstats tips` 44, `soccer base` 47, `soccerstats predictions` 50. `soccer stats` (planner volume 1.1k) is at 64.
- SE Ranking’s UK organic estimate of 215 visits and 150 keywords is a model. It is not the UK Search Console number (13 clicks) and it is not the worldwide number (593 clicks).

Other baseline:

- Audit, 29 Nov 2026, JavaScript rendering off: health **98**, 157 pages, **0** errors, **5** speed warnings, **329** notices. Notices that matter: 85 noindex, 85 nofollow, 8 duplicate H1s, 4 pages with one internal inlink.
- Backlinks: 354 links, 317 referring domains, domain trust **17**, page trust **6**, broken backlinks 0.
- AI search, last 30 days, brand “Soccer Stats Hub”: presence **0.007%**. AI Overview mentions 2, link presence 5. ChatGPT link presence 1. AI Mode, Gemini, and Perplexity are 0.
- Pillar scores: Technical **88** / Content **42** / Topical **35** / AI Search **8**.

## Lead theme

Non-homepage clicks. The homepage already ranks for the current brands. `xgtipping` and `soccer stats hub` sit at positions 1–2 with CTRs of 66–84%. A title rewrite aimed at “soccer stats” or “football tips hub” would risk that.

About 18 clicks in 30 days landed off the homepage. `/fixtures/` and `/about/` are already on page 1 and under-click. `/highest-scoring-leagues/` is the only topic URL that already earns clicks. `/bttsfixtures/` does not, despite a planner volume of 170 for `both team to score stats`.

The non-brand queries that do get clicks are xG, head-to-head, and “edge” stats. UK stays the rank-tracking country. It is not where the clicks are. This quarter does not add a Kenya engine and does not rewrite the site for another country.

## Top 5 competitors

SE Ranking’s UK similar-site widget for November 2026. These are peers of a similar size, not the live SERP for “soccer stats”.

| Domain | Domain trust | Organic traffic estimate | What this pass can say they own |
|---|---|---|---|
| soccerbasescout.com | 42 | 448 | Similar-site peer. Live SERP clusters were not pulled. |
| soccerstats.info | 74 | 143 | Highest trust in the peer set. |
| progressivebetting.co.uk | 28 | 105 | UK-facing peer. |
| h2hfacts.com | 40 | 75 | Head-to-head stats peer. |
| soccerstatshub.com | 17 | 215 estimated / 13 UK clicks | Homepage brand queries, not topic URLs. |

## Phase 1 — Foundations (weeks 1–4)

**Goal:** stop treating the UK tracker as traffic, and earn clicks on URLs that already rank.

| # | Work item | Skill / source | Owner | Effort | Phase-end metric |
|---|---|---|---|---|---|
| 1.1 | Use Search Console as the scoreboard. Leave Analytics disconnected. | GSC, already connected | Greg | S | Page and country split saved |
| 1.2 | Do not add “Football Tips Hub” to the homepage title. If the old name is still yours, a line on `/about/` is the only safe home, and only after the query report. | GSC query export | Greg | S | Homepage title unchanged |
| 1.3 | Pull queries for `/fixtures/`, `/about/`, `/articles/`, and `/highest-scoring-leagues/` before any title edit. | GSC page+query | Greg | S | Query list saved. Titles change only if the queries say the snippet is the problem. |
| 1.4 | Refresh `/highest-scoring-leagues/` and link it from the homepage body as well as the existing nav. BTTS waits. | `seo-page` follow-up | Greg | M | Page states both highest and lowest scoring, links to methodology |
| 1.5 | Rebuild the UK rank tracker. Keep `soccer stats`, `soccer base`, `soccerstats tips`. Add `free xg stats`, `best xg stats predictions`, `soccer h2h stats predictions`, `edge football stats`, `highest scoring leagues`, `lowest scoring leagues`, Premier League 2026/27, strength rankings, market reliability. Collapse the “football stats and predictions” duplicates to one. | SE Ranking UI, not code | Greg | S | Tracker matches GSC queries |
| 1.6 | Classify the 85 noindex / nofollow URLs. Leave fixture and empty-season pages. Fix anything else. | `seo-technical-audit` | Greg | S | Noindex set classified |
| 1.7 | Fix the 5 speed warnings, 8 duplicate H1s, and 4 single-inlink pages. Leave the 72 uncompressed-JS and large-CSS notices. | `seo-technical-audit` | Greg | M | Warnings down from 5 |

**Phase exit criteria:** query-level GSC saved for the four URLs, any snippet change justified by those queries, the scoring-leagues page refreshed, the tracker retargeted, noindex classified. No expectation of a UK top-10 head term.

Detail: [04-phase-1-foundations.md](04-phase-1-foundations.md).

## Phase 2 — Build (weeks 5–8)

**Goal:** a scoring and xG cluster whose URLs, not the homepage, collect the non-brand clicks.

| # | Work item | Skill / source | Owner | Effort | Phase-end metric |
|---|---|---|---|---|---|
| 2.1 | Pillar `/highest-scoring-leagues/`. Spokes already on the site: `/fixtureshigh/`, `/competitions/compare/`, the xG and methodology articles, `/bttsfixtures/` later. Do not write new competition pages. Link Champions League first (10 impressions, position 5.6, 0 clicks). | `seo-keyword-cluster` | Greg | M | Four tracked keywords land off the homepage |
| 2.2 | Link those pages to `how-we-predict-a-game`, the autumn backtest, home advantage by league, and non-penalty xG. | `seo-content-brief` | Greg | S | Scoring page links to methodology and an xG article |
| 2.3 | Schema on this cluster only, using JSON-LD the site already emits. | `seo-schema` | Greg | S | FAQ or dataset present on the pillar |
| 2.4 | Do not commission a homepage essay for `soccer stats`. | Rank tracker + GSC | Greg | S | No new homepage target for that query |

**Phase exit criteria:** at least four tracked keywords land on a URL other than the homepage, and the scoring page links to the xG articles and to methodology.

Detail: [05-phase-2-build.md](05-phase-2-build.md).

## Phase 3 — Compound + measure (weeks 9–12)

**Goal:** make the cluster citable, then judge it on Search Console page clicks.

| # | Work item | Skill / source | Owner | Effort | Phase-end metric |
|---|---|---|---|---|---|
| 3.1 | Rewrite the scoring page and one xG article so an AI Overview can lift a definition, a dated table, and a methodology link. | `seo-geo` | Greg | M | AI Overview mentions 4–6, from 2 |
| 3.2 | Do not buy links. Offer the scoring table only where a page already cites league stats. | `seo-backlink-gap` | Greg | S | Referring domains not chased |
| 3.3 | Compare Search Console for 29 Jan–28 Feb 2027 with 29 Oct–28 Nov 2026, by page and by country. | `seo-drift compare` | Greg | S | Non-homepage clicks vs the 18 baseline |

**Phase exit criteria:** the comparison is written, and the cluster pages contain a definition, a dated table, and a methodology link.

Detail: [06-phase-3-compound.md](06-phase-3-compound.md).

## Critical path

Pull the query report for `/fixtures/`, `/about/`, and `/highest-scoring-leagues/` before any title edit. Refresh the scoring-leagues page before BTTS and before any new article. Cluster links come after that refresh. The AI citation pass is last.

The tips-hub decision is to leave the homepage title alone unless that old name is still yours. Speed warnings, duplicate H1s, and the four weak inlink pages sit beside this path. They do not block it.

Full map: [evidence/07-dependencies-and-critical-path.md](evidence/07-dependencies-and-critical-path.md).

## Metrics

Brand clicks are a hold, not a growth target. The program is the other URLs, and the UK click count, which is 13.

| Metric | Type | Current | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|---|---|
| Search Console clicks, all countries | Lagging | 593 | ~620 | ~660 | ~720 |
| Non-homepage clicks | Leading | ~18 | ~30 | ~50 | ~80 |
| UK clicks | Lagging | 13 | ~18 | ~30 | ~45 |
| UK tracked keywords in the top 30 | Leading | 0 | 0 | 3 | 5 |
| Audit warnings | Leading | 5 | 2 | 0 | 0 |
| AI Overview mentions | Leading | 2 | 2 | 2 | 4–6 |

If brand clicks in Kenya or Nigeria fall, that is a regression even if the total holds. A UK jump past ~45 needs the tips-hub impressions to become relevant, which this plan does not force.

## Constraints / caveats

- Search Console totals and the sum of named queries do not match. Page totals are the safer split.
- The UK rank tracker and the 215-visit estimate are a competitive picture, not the traffic baseline.
- The first read could not list which queries rank `/fixtures/` or `/about/`. Snippet edits wait on that export.
- The audit did not execute JavaScript, so the health score of 98 can miss client-rendered problems.
- Content scores in the rank tracker were empty.
- No live SERP or keyword-gap export. `seo-competitor-gap-analysis` stays optional because it spends credits.
- Local SEO does not apply. A Kenya or Nigeria rank-tracker engine is out of scope unless brand clicks there drop.
- Google Analytics is not connected. Signup conversion is not a metric this quarter.

## Recommended next step

Run the Phase 1 work items in [04-phase-1-foundations.md](04-phase-1-foundations.md). After week 4, compare Search Console with the 29 Oct–28 Nov baseline, then adjust Phase 2.
