# Phase 1 implementation, 29 Nov 2026

Search Console window: 29 Oct–28 Nov 2026, web search, all countries. Pulled from the connected SE Ranking property (site id 13279472) with `page` plus `page_type=contains`. Titles were left as they are. The queries do not ask for a rewrite.

## Noindex

The audit’s 85 noindex URLs split into two intentional sets.

- 84 are `/fixture/...`. Fixture pages are noindex and are kept out of the sitemap. Left as they are.
- 1 is `/competition/colombian-primera-division/`, served `noindex, follow` because that season has no live averages. Left as it is.

No account, reset, cancel, or indexable hub URL is in the set.

## Queries before any title edit

Named queries only. Page click totals from the earlier page report are in parentheses, because some clicks have no query string.

### `/fixtures/` (7 page clicks)

| Query | Clicks | Impressions | CTR | Position |
| --- | ---: | ---: | ---: | ---: |
| soccer stats hub | 5 | 42 | 11.9% | 3.1 |
| soccerstatshub | 2 | 42 | 4.8% | 1.2 |
| statshub | 0 | 1 | 0% | 51 |

These are brand queries. The homepage already takes the same queries at positions 1–2 with CTRs of 66–84%. The fixtures title stays `Upcoming Fixtures | Soccer Stats Hub`. A rewrite toward the brand would compete with the homepage. A rewrite toward “upcoming fixtures” would describe a query this URL is not ranking for.

### `/about/` (0 page clicks)

| Query | Clicks | Impressions | CTR | Position |
| --- | ---: | ---: | ---: | ---: |
| soccerstatshub | 0 | 30 | 0% | 1.0 |
| soccer stats hub | 0 | 6 | 0% | 8.2 |
| goal stats hub | 0 | 1 | 0% | 15 |

No “tips hub” query lands here. The old name stays off this page and off the homepage title.

### `/articles/` (1 page click)

| Query | Clicks | Impressions | CTR | Position |
| --- | ---: | ---: | ---: | ---: |
| soccerstatshub | 1 | 12 | 8.3% | 1.0 |
| soccer stats hub | 0 | 1 | 0% | 1.0 |
| which platforms specialise in data-driven football match predictions? reddit | 0 | 1 | 0% | 1.0 |

The articles index title stays.

### `/highest-scoring-leagues/` (9 page clicks, 2 of them named)

17 named queries, almost all a single impression. The two clicks are `country with highest over 2.5 goals` (position 22) and `low score` (position 14). Other named queries include `high scoring teams today`, `league with most goals in second half`, `leagues with over 2.5 goals`, `lowest scoring teams`, and `top leagues with over 2.5 goals`. The title already says highest and lowest scoring. It stays. The refresh is the definition, the date, and the links.

## What the code now does

- Competition H1s use the longer catalog name, so the eight duplicates are distinct: Swiss Super League, Greek Super League, Scottish Championship, Brazil Serie A, and Austrian Bundesliga, against Championship, Serie A, and Bundesliga. Checked on the local server, one `h1` each.
- `/highest-scoring-leagues/` states that highest and lowest scoring mean goals per match, dates the tables, and links to Over 2.5 fixtures, methodology, the competition comparison, home advantage by league, and BTTS. The homepage guest HTML links the same scoring page. The nav link was already there.
- The four articles whose only inlink was `/articles/` are also linked from `/methodology/`: how do you predict a football match, home advantage by league, the autumn 2026 backtest, and the World Cup 2026 awards. Home advantage is linked from the scoring page as well.
- `/strength-rankings/` HTML on the local server is about 618KB, down from about 7.3MB, and the document no longer contains the match lists. Opening a club still requests the full overview in the browser. `GET /strength-rankings-overview?slim=1` on the API returns the same cut. That request is what makes the first byte fast, and it applies once the API is deployed.
- The prediction-league leaderboard reads user names in batches of 100 instead of one read per row. The BTTS response is cached for 10 minutes on the API, and the page now shares one fetch across its three tables. Both apply once the API is deployed. The pages also send a short shared-cache header.
- The homepage lab TBT warning (0.8s) is the interactive app loading on that URL. The fixture list is that app, so its load was left on the existing idle prefetch.

## Not in this pass

The UK rank tracker was not edited. Rebuilding that keyword list is a change in SE Ranking, and it is not what this implementation was asked to ship. `/bttsfixtures/` was not rewritten. No title on the homepage, fixtures, about, articles, or the scoring page was changed.
