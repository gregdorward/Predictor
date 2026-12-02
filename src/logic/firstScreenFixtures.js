import { resolveFootyStatsLeagueId } from "../seo/competitionCatalog";
import { applyBestFtOddsToMatch, syncMatchDisplayOdds } from "./bestMatchOdds";

/** Enough rows to fill a phone screen. Further leagues wait for the full build. */
export const FIRST_SCREEN_MIN_FIXTURES = 6;
export const FIRST_SCREEN_MAX_LEAGUES = 4;

function isYouthOrReserveTeam(name) {
  const lowered = String(name || "").toLowerCase().trim();
  return (
    lowered.includes("u16") ||
    lowered.includes("u17") ||
    lowered.includes("u18") ||
    lowered.includes("u19") ||
    lowered.includes("u20") ||
    lowered.includes("u21") ||
    lowered.includes("u23") ||
    lowered.includes("reserves") ||
    lowered.includes("reserve") ||
    lowered.endsWith(" b") ||
    lowered.endsWith(" ii")
  );
}

function kickOffTime(unixSeconds) {
  const unix = Number(unixSeconds);
  if (!Number.isFinite(unix) || unix <= 0) return "";
  return new Date(unix * 1000).toLocaleString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function stubMatch(fixture, league, leagueIndex, isFirstInLeague) {
  const match = {
    id: fixture.id,
    competition_id: fixture.competition_id,
    date: fixture.date_unix,
    time: kickOffTime(fixture.date_unix),
    homeTeam: fixture.home_name,
    awayTeam: fixture.away_name,
    stadium: fixture.stadium_name,
    homeOdds: fixture.odds_ft_1 != null ? Number(fixture.odds_ft_1).toFixed(2) : "-",
    awayOdds: fixture.odds_ft_2 != null ? Number(fixture.odds_ft_2).toFixed(2) : "-",
    drawOdds: fixture.odds_ft_x != null ? Number(fixture.odds_ft_x).toFixed(2) : "-",
    odds_comparison: fixture.odds_comparison || null,
    homeBadge: fixture.home_image || "-",
    awayBadge: fixture.away_image || "-",
    status: fixture.status,
    homeGoals: fixture.homeGoalCount,
    awayGoals: fixture.awayGoalCount,
    leagueName: isFirstInLeague ? league.name : null,
    leagueDesc: league.name,
    leagueIndex,
    leagueID: league.element.id,
    omit: false,
    game: `${fixture.home_name} v ${fixture.away_name}`,
    shell: true,
  };

  if (fixture.odds_comparison) {
    applyBestFtOddsToMatch(match, fixture.odds_comparison);
  }
  syncMatchDisplayOdds(match);
  return match;
}

/**
 * The same league order as the full board, stopped once the first screen is full.
 * A league with no matches is skipped. The first league that has matches is always
 * included, then the next ones until there are enough rows to fill the screen.
 *
 * @param {Array} fixtureArray raw matches payload
 * @param {Array<{ name: string, element: { id: number } }>} orderedLeagues
 */
export function buildFirstScreenFixtures(fixtureArray, orderedLeagues) {
  if (!Array.isArray(fixtureArray) || !Array.isArray(orderedLeagues)) return [];

  const screen = [];
  let leaguesIncluded = 0;

  for (let i = 0; i < orderedLeagues.length; i++) {
    const league = orderedLeagues[i];
    const leagueId = league?.element?.id;
    if (leagueId == null) continue;

    const games = fixtureArray.filter((fixture) => {
      if (resolveFootyStatsLeagueId(fixture?.competition_id) !== leagueId) return false;
      const home = fixture?.home_name || "";
      const away = fixture?.away_name || "";
      if (!home || !away || fixture.id == null) return false;
      if (isYouthOrReserveTeam(home) || isYouthOrReserveTeam(away)) return false;
      if (fixture.homeID === 5543 || fixture.awayID === 5543) return false;
      return true;
    });

    if (!games.length) continue;

    games.forEach((fixture, index) => {
      screen.push(stubMatch(fixture, league, i, index === 0));
    });
    leaguesIncluded += 1;

    if (screen.length >= FIRST_SCREEN_MIN_FIXTURES || leaguesIncluded >= FIRST_SCREEN_MAX_LEAGUES) {
      break;
    }
  }

  return screen;
}
