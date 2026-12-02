import {
  getCompetitionById,
  resolveFixtureLeagueName,
  resolveFootyStatsLeagueId,
} from "./competitionCatalog";
import { buildFixtureUrl } from "./fixtureSlug";
import { HOMEPAGE_LEAGUE_ORDER } from "../logic/homepageLeagueOrder";

const LEAGUE_INDEX = new Map(HOMEPAGE_LEAGUE_ORDER.map((id, index) => [id, index]));

export function isYouthOrReserveTeam(name) {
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

export function formatLondonKickOff(dateUnix) {
  const unix = Number(dateUnix);
  if (!Number.isFinite(unix) || unix <= 0) return "TBC";
  return new Date(unix * 1000).toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/London",
  });
}

export function selectHomepageFixtures(matches) {
  const rows = [];
  for (const match of matches || []) {
    const leagueId = resolveFootyStatsLeagueId(match?.competition_id);
    if (leagueId == null || !LEAGUE_INDEX.has(leagueId)) continue;
    const home = match.home_name || match.homeTeam || "";
    const away = match.away_name || match.awayTeam || "";
    if (!home || !away || match.id == null) continue;
    if (isYouthOrReserveTeam(home) || isYouthOrReserveTeam(away)) continue;
    rows.push({
      leagueId,
      league: getCompetitionById(leagueId)?.name || resolveFixtureLeagueName(match) || "League",
      kickOff: formatLondonKickOff(match.date_unix ?? match.date),
      home,
      away,
      href: buildFixtureUrl(home, away, match.id),
      dateUnix: Number(match.date_unix ?? match.date) || 0,
    });
  }

  rows.sort((a, b) => {
    const leagueDiff = LEAGUE_INDEX.get(a.leagueId) - LEAGUE_INDEX.get(b.leagueId);
    if (leagueDiff !== 0) return leagueDiff;
    return a.dateUnix - b.dateUnix;
  });

  const groups = [];
  for (const row of rows) {
    const fixture = {
      kickOff: row.kickOff,
      home: row.home,
      away: row.away,
      href: row.href,
    };
    const last = groups[groups.length - 1];
    if (!last || last.leagueId !== row.leagueId) {
      groups.push({ leagueId: row.leagueId, league: row.league, fixtures: [fixture] });
    } else {
      last.fixtures.push(fixture);
    }
  }
  return groups;
}
