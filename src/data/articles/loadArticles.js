import indexData from "./index.json";
import worldCupAwards from "./world-cup-2026-awards.json";
import howWePredict from "./how-we-predict-a-game.json";
import customiseTipsFilters from "./customise-tips-filters.json";
import nonPenaltyXgPredictions from "./non-penalty-xg-predictions.json";
import whatSetsSoccerStatsHubApart from "./what-sets-soccer-stats-hub-apart.json";
import soccerStatsHubBacktestResults from "./soccer-stats-hub-backtest-results.json";
import soccerStatsHubBacktestAutumn2026 from "./soccer-stats-hub-backtest-autumn-2026.json";
import homeAdvantageByLeague from "./home-advantage-by-league-2026-27.json";
import canOneFactorPredict from "./can-one-factor-predict-a-football-match.json";
import isVarRuiningFootball from "./is-var-ruining-football.json";
import doesTheNewManagerBounceExist from "./does-the-new-manager-bounce-exist.json";

const ARTICLE_BY_SLUG = {
  [doesTheNewManagerBounceExist.slug]: doesTheNewManagerBounceExist,
  [isVarRuiningFootball.slug]: isVarRuiningFootball,
  [canOneFactorPredict.slug]: canOneFactorPredict,
  [homeAdvantageByLeague.slug]: homeAdvantageByLeague,
  [soccerStatsHubBacktestResults.slug]: soccerStatsHubBacktestResults,
  [soccerStatsHubBacktestAutumn2026.slug]: soccerStatsHubBacktestAutumn2026,
  [whatSetsSoccerStatsHubApart.slug]: whatSetsSoccerStatsHubApart,
  [nonPenaltyXgPredictions.slug]: nonPenaltyXgPredictions,
  [customiseTipsFilters.slug]: customiseTipsFilters,
  [howWePredict.slug]: howWePredict,
  [worldCupAwards.slug]: worldCupAwards,
};

export function getArticleIndex() {
  return indexData.articles || [];
}

export function getArticleBySlug(slug) {
  return ARTICLE_BY_SLUG[slug] || null;
}

export function getAllArticleSlugs() {
  return getArticleIndex().map((entry) => entry.slug);
}

export function getArticleListingMeta(slug) {
  return getArticleIndex().find((entry) => entry.slug === slug) || null;
}
