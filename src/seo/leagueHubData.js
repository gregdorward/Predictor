import { getDomesticLeagueRows, rankByMetric } from "./competitionOverviewData";

const SECOND_HALF_TABLE_LIMIT = 10;
const OVER25_TABLE_LIMIT = 10;

function toLeagueHubRow(row) {
  return {
    slug: row.slug,
    league: row.name ?? null,
    leagueCountry: row.country ?? null,
    played: row.played ?? null,
    averageGoals: row.avgGoals ?? null,
    over25Percentage: row.over25 ?? null,
    under25Percentage: row.under25 ?? null,
    bttsPercentage: row.btts ?? null,
    goalsFirstHalf: row.goalsFirstHalf ?? null,
    goalsSecondHalf: row.goalsSecondHalf ?? null,
  };
}

/**
 * Covered domestic leagues split at the middle by goals per match, so every
 * league appears in exactly one of the highest and lowest tables.
 */
export function buildScoringLeagueTables(overview) {
  const ranked = rankByMetric(
    getDomesticLeagueRows(overview?.competitions),
    "avgGoals"
  ).map(toLeagueHubRow);
  const highCount = Math.ceil(ranked.length / 2);

  return {
    highest: ranked.slice(0, highCount),
    lowest: ranked.slice(highCount).reverse(),
    over25: ranked
      .filter((row) => row.over25Percentage !== null)
      .sort((a, b) => b.over25Percentage - a.over25Percentage)
      .slice(0, OVER25_TABLE_LIMIT),
    secondHalf: ranked
      .filter((row) => row.goalsSecondHalf !== null)
      .sort((a, b) => b.goalsSecondHalf - a.goalsSecondHalf)
      .slice(0, SECOND_HALF_TABLE_LIMIT),
  };
}

export function buildBttsLeagueRows(overview) {
  return rankByMetric(
    getDomesticLeagueRows(overview?.competitions),
    "btts"
  ).map(toLeagueHubRow);
}

export function overviewDate(overview) {
  const match = String(overview?.generatedAt || "").match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}