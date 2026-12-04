import { resolveFixtureLeagueName } from "./competitionCatalog";
import { isCompetitionSeasonEmpty } from "./competitionSeason";
import { isValidOverviewPayload, omitUnreliableComparisonMetricsFromOverview } from "./competitionOverviewData";
import { isValidMriOverviewPayload } from "./marketReliabilityData";
import {
  isValidStrengthOverviewPayload,
  pageStrengthOverview,
} from "../logic/strengthRankings";
import {
  buildFixtureUrl,
  FIXTURE_SITEMAP_WINDOW_DAYS,
  isFixtureFinished,
} from "./fixtureSlug";

const ORIGIN = process.env.NEXT_PUBLIC_EXPRESS_SERVER || "https://api.soccerstatshub.com/";
const MLS_SEASON_ID = 16504;

/** Default budget for sitemap / SEO server fetches (ms). */
export const SEO_FETCH_TIMEOUT_MS = 4000;

function originUrl(path) {
  const base = ORIGIN.endsWith("/") ? ORIGIN : `${ORIGIN}/`;
  return `${base}${String(path).replace(/^\//, "")}`;
}

async function fetchJson(path, { timeoutMs = SEO_FETCH_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(originUrl(path), {
      headers: { accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCompetitionTables(
  seasonId,
  dateStr = formatApiDate(new Date()),
  { timeoutMs = 6000 } = {}
) {
  const json = await fetchJson(`tables/${seasonId}/${dateStr}`, { timeoutMs });
  return json?.data ?? null;
}

export async function fetchLeagueFixtures(
  seasonId,
  { timeoutMs = 10000 } = {}
) {
  const json = await fetchJson(`leagueFixtures/${seasonId}`, { timeoutMs });
  if (!Array.isArray(json?.data)) return null;

  let allData = json.data;
  const maxPage = Number(json.pager?.max_page) || 1;

  for (let page = 2; page <= maxPage; page += 1) {
    const pageJson = await fetchJson(`leagueFixtures/${seasonId}?page=${page}`, {
      timeoutMs,
    });
    if (!Array.isArray(pageJson?.data)) break;
    allData = allData.concat(pageJson.data);
  }

  return allData;
}

export async function fetchCompetitionData(seasonId, { timeoutMs = 8000 } = {}) {
  try {
    const json = await fetchJson(`competition/${seasonId}`, {
      timeoutMs,
    });
    if (!json?.success || !json?.data) return null;
    if (Number(seasonId) === MLS_SEASON_ID) {
      const tableJson = await fetchJson(
        `tables/${seasonId}/${formatApiDate(new Date())}`,
        { timeoutMs: 4000 }
      );
      const tableData = tableJson?.data;
      if (tableData?.league_table) {
        json.data.league_table = tableData.league_table;
      }
      if (tableData?.specific_tables) {
        json.data.specific_tables = tableData.specific_tables;
      }
    }
    return json.data;
  } catch {
    return null;
  }
}

/** Pre-built cross-league comparison blob for /competitions/compare/. */
export async function fetchCompetitionOverview({ timeoutMs = 6000 } = {}) {
  const json = await fetchJson("competition-overview", { timeoutMs });
  return isValidOverviewPayload(json)
    ? omitUnreliableComparisonMetricsFromOverview(json)
    : null;
}

/** Pre-built Market Reliability Index blob for /market-reliability/. */
export async function fetchMarketReliabilityOverview({ timeoutMs = 6000 } = {}) {
  const json = await fetchJson("market-reliability-overview", { timeoutMs });
  return isValidMriOverviewPayload(json) ? json : null;
}

/** Pre-built strength rankings blob for /strength-rankings/. */
export async function fetchStrengthOverview({ timeoutMs = 12000 } = {}) {
  const slim = await fetchJson("strength-rankings-overview?slim=1", { timeoutMs });
  const page = pageStrengthOverview(slim);
  if (page && isValidStrengthOverviewPayload(page)) return page;
  const full = await fetchJson("strength-rankings-overview", { timeoutMs });
  const fallback = pageStrengthOverview(full);
  return fallback && isValidStrengthOverviewPayload(fallback) ? fallback : null;
}

/** Firestore monthly stats for /prediction-league/ SSR. */
export async function fetchLeaderboard(monthKey, { timeoutMs = 6000 } = {}) {
  const json = await fetchJson(`leaderboard/${monthKey}`, { timeoutMs });
  return Array.isArray(json) ? json : [];
}

export async function fetchMatchSnapshot(
  matchId,
  { timeoutMs = 6000 } = {}
) {
  try {
    const json = await fetchJson(`match/snapshot/${matchId}`, {
      timeoutMs,
    });
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchMatchesForDate(dateStr, { timeoutMs = SEO_FETCH_TIMEOUT_MS } = {}) {
  const list = await fetchMatchesForDateResult(dateStr, { timeoutMs });
  return list ?? [];
}

/** Null when the match feed fails. An empty array is a real day with no matches. */
export async function fetchMatchesForDateResult(dateStr, { timeoutMs = SEO_FETCH_TIMEOUT_MS } = {}) {
  const json = await fetchJson(`matches/${dateStr}`, { timeoutMs });
  if (!json || json.error) return null;
  const list = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
  return list;
}

export function formatApiDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function fetchUpcomingFixtureIds(days = 3) {
  const ids = new Set();
  const today = new Date();

  const dateStrings = [];
  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    dateStrings.push(formatApiDate(date));
  }

  const results = await Promise.all(
    dateStrings.map((dateStr) => fetchMatchesForDate(dateStr))
  );

  for (const matches of results) {
    for (const match of matches) {
      if (match?.id != null) ids.add(String(match.id));
    }
  }

  return [...ids];
}

function fixtureDateFromMatch(match) {
  const dateUnix = match?.date_unix ?? match?.date;
  if (dateUnix == null) return null;
  const date = new Date(Number(dateUnix) * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function formatFixtureDate(match) {
  const date = fixtureDateFromMatch(match);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatFixtureDateKey(match) {
  const date = fixtureDateFromMatch(match);
  if (!date) return "unknown";
  return date.toISOString().slice(0, 10);
}

function formatFixtureKickOff(match) {
  const date = fixtureDateFromMatch(match);
  if (!date) return "";
  return date.toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
}

function matchToFixtureLink(match) {
  if (!match?.id) return null;
  const home = match.home_name || match.homeTeam || "Home";
  const away = match.away_name || match.awayTeam || "Away";
  return {
    matchId: String(match.id),
    label: `${home} vs ${away}`,
    href: buildFixtureUrl(home, away, match.id),
    league: resolveFixtureLeagueName(match),
    homeTeam: home,
    awayTeam: away,
    date: formatFixtureDate(match),
    dateKey: formatFixtureDateKey(match),
    kickOff: formatFixtureKickOff(match),
  };
}

export async function mapWithConcurrency(items, concurrency, mapper) {
  if (items.length === 0) return [];
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

/**
 * Cross-check fixture links against match snapshots so sitemap URLs match
 * fixture page noindex rules. The daily matches list can lag behind snapshot
 * status (e.g. suspended still listed as incomplete).
 */
export async function filterIndexableFixtureLinks(
  links,
  { snapshotTimeoutMs = 2000, concurrency = 12 } = {}
) {
  const checked = await mapWithConcurrency(links, concurrency, async (link) => {
    if (!link?.matchId) return link;

    const snapshot = await fetchMatchSnapshot(link.matchId, {
      timeoutMs: snapshotTimeoutMs,
    });
    if (snapshot && isFixtureFinished(snapshot)) return null;
    return link;
  });

  return checked.filter(Boolean);
}

/**
 * Keep sitemap competition URLs aligned with page noindex rules: empty /
 * unstarted seasons are noindex and must not appear in the sitemap.
 * If a fetch fails, exclude the URL (safer than advertising a noindex page).
 */
export async function filterIndexableCompetitions(
  competitions,
  { concurrency = 8 } = {}
) {
  const checked = await mapWithConcurrency(
    competitions,
    concurrency,
    async (competition) => {
      if (!competition?.id || !competition?.slug) return null;
      const data = await fetchCompetitionData(competition.id);
      if (!data || isCompetitionSeasonEmpty(data)) return null;
      return competition;
    }
  );

  return checked.filter(Boolean);
}

/**
 * Upcoming fixture links for sitemaps / index pages.
 * Fetches date windows in parallel with per-request timeouts so one slow day
 * cannot hang the whole response.
 */
export async function fetchUpcomingFixtureLinks({
  excludeMatchId = null,
  limit = 150,
  days = FIXTURE_SITEMAP_WINDOW_DAYS,
  timeoutMs = SEO_FETCH_TIMEOUT_MS,
} = {}) {
  const today = new Date();
  const dateStrings = [];
  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    dateStrings.push(formatApiDate(date));
  }

  const settled = await Promise.allSettled(
    dateStrings.map((dateStr) => fetchMatchesForDate(dateStr, { timeoutMs }))
  );

  const links = [];
  for (const result of settled) {
    const matches = result.status === "fulfilled" ? result.value : [];
    for (const match of matches) {
      if (excludeMatchId != null && String(match.id) === String(excludeMatchId)) {
        continue;
      }
      if (isFixtureFinished(match)) continue;

      const link = matchToFixtureLink(match);
      if (!link) continue;

      links.push(link);
      if (links.length >= limit) return links;
    }
  }

  return links;
}
