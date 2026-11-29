# Dependencies and critical path

```mermaid
flowchart LR
  queryPages[Pull GSC queries for page-1 URLs]
  snippets[Change a title only if the queries say so]
  scoring[Refresh highest-scoring-leagues]
  homeLink[Link it from the homepage body]
  cluster[xG and scoring internal links]
  ai[Citation pass]
  queryPages --> snippets
  scoring --> homeLink
  scoring --> cluster
  cluster --> ai
```

## On the critical path

1. Query export for `/fixtures/`, `/about/`, `/articles/`, and `/highest-scoring-leagues/`.
2. Title edits only where that export shows a mismatch. No export, no title edit.
3. Refresh `/highest-scoring-leagues/` so both tables are explicit, dated, and linked to methodology.
4. Homepage body link to that page. The nav link already exists.
5. Phase 2 internal links from that page to the xG and methodology articles.
6. Phase 3 citation pass on the same pages.

## Off the critical path

- Classifying the 85 noindex URLs, and fixing any that are not fixtures or empty seasons.
- The 5 speed warnings, 8 duplicate H1s, and 4 single-inlink pages.
- Retargeting the UK rank tracker. Needed for the Phase 2 “four keywords off the homepage” metric, not for the page refresh itself.
- The Football Tips Hub decision. Default is to leave the homepage title alone.
- A Kenya rank-tracker engine. Add it only if Kenya brand clicks fall from 192.

## What blocks what

BTTS copy waits on the scoring-page refresh. New articles wait on that same refresh. The AI citation pass waits on the cluster links. A homepage title change aimed at tips-hub or `soccer stats` blocks nothing because it is not in the plan.
