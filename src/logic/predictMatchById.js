import { leaguesReady, orderedLeagues } from "../App";
import { apiGetUrl } from "../utils/apiUrl";
import { resolveLeagueAveragesForDate, toFormDateKeyFromIso } from "../utils/leagueAverages";
import {
  allForm,
  allLeagueResultsArrayOfObjects,
} from "./getFixtures";
import {
  calculateScore,
  flushPendingSshSnapshots,
  setSingleMatchPredictionData,
  isBelowMinMatchesForPrediction,
} from "./getScorePredictions";
import {
  buildAllFormEntry,
  buildLeaguePositionsFromTable,
  buildMatchFromFixture,
  enrichMatchForFixturePageDisplay,
  formatDateForApi,
} from "./buildSingleMatch";
import { resolveLeagueResultsForCompetition } from "./leagueResultsLoader";
import { buildFixtureHeadToHead } from "./fixturePageH2h";
import { fetchFixtureSeasonStats } from "./fetchFixtureSeasonStats";
import { resolveFootyStatsLeagueId } from "../seo/competitionCatalog";
import { lookupFixtureStrength } from "./strengthRankings";
import {
  mergeFormEntry,
  mergeLeagueResults,
} from "./predictMatchGlobals";
import {
  applyFixturePageFootyStatsFallback,
  preserveFormEntryWindows,
} from "./fixturePageFootyStatsFallback";
import {
  getFeaturedFixtureId,
  isFeaturedFreeFixture,
} from "./featuredFreeFixture";

export async function predictMatchById(matchId) {
  const snapshotRes = await fetch(apiGetUrl(`match-snapshot/${matchId}`));
  if (!snapshotRes.ok) {
    throw new Error("Match not found");
  }

  const snapshot = await snapshotRes.json();
  const fixture = snapshot?.data;
  if (!fixture?.id) {
    throw new Error("Invalid match data");
  }

  const competitionId = resolveFootyStatsLeagueId(fixture.competition_id);
  const leagueMeta = orderedLeagues.find((l) => l.element.id === competitionId);
  const leagueName =
    leagueMeta?.name || fixture.competition_name || fixture.league_name || "League";

  const dateStr = formatDateForApi(fixture.date_unix);

  const formDateKey = toFormDateKeyFromIso(dateStr);

  const [tableRes, predictedScoresRes, dayMatchesRes] =
    await Promise.all([
      fetch(apiGetUrl(`tables/${competitionId}/${dateStr}`)),
      fetch(`${process.env.NEXT_PUBLIC_EXPRESS_SERVER}predictedScores2`),
      fetch(apiGetUrl(`matches/${dateStr}`)),
    ]);

  let dayList = [];
  if (dayMatchesRes.ok) {
    const dayPayload = await dayMatchesRes.json();
    dayList = Array.isArray(dayPayload?.data)
      ? dayPayload.data
      : Array.isArray(dayPayload)
        ? dayPayload
        : [];
    const fromDay = dayList.find((entry) => entry.id === fixture.id);
    if (fromDay) {
      Object.assign(fixture, fromDay);
    }
  }

  // Match homepage featured pick: league order is only set after leaguesReady.
  await leaguesReady;
  const featuredFixtureId = getFeaturedFixtureId(dayList, orderedLeagues);

  if (!tableRes.ok) {
    throw new Error("Failed to load league table");
  }

  const table = await tableRes.json();
  const leaguePositions = buildLeaguePositionsFromTable(table);
  const leagueResults = await resolveLeagueResultsForCompetition(
    competitionId,
    leagueName
  );

  const { averages: leagueAverages } = await resolveLeagueAveragesForDate({
    formDateKey,
    isoDate: dateStr,
    leagueResults: [leagueResults],
    // Fixture pages only load one league; never persist a partial dated snapshot.
    persist: false,
  });

  const match = buildMatchFromFixture(fixture, competitionId, leagueName);
  const formEntry = await buildAllFormEntry(
    match,
    fixture,
    competitionId,
    leaguePositions
  );

  mergeFormEntry(allForm, formEntry);
  mergeLeagueResults(allLeagueResultsArrayOfObjects, leagueResults);

  const preservedFormEntry = preserveFormEntryWindows(formEntry);

  const predictedScores = await predictedScoresRes.json();
  setSingleMatchPredictionData({ leagueAverages, predictedScores });

  const index = 2;
  const divider = 10;

  if (match.status === "canceled") {
    match.goalsA = "P";
    match.goalsB = "P";
    match.completeData = false;
    await calculateScore(match, index, divider, false, predictedScores, []);
  } else if (isBelowMinMatchesForPrediction(match)) {
    // Skip tip scoring this early — no tip, no win/loss settlement.
    match.goalsA = "x";
    match.goalsB = "x";
    match.unroundedGoalsA = undefined;
    match.unroundedGoalsB = undefined;
    match.completeData = false;
    match.predictionsUnavailable = true;
    delete match.prediction;
    match.predictionOutcome = undefined;
    match.exactScore = false;
    match.profit = 0;
    match.omit = false;
  } else {
    [match.goalsA, match.goalsB, match.unroundedGoalsA, match.unroundedGoalsB] =
      await calculateScore(match, index, divider, true, predictedScores, []);
    match.completeData = true;
    if (isBelowMinMatchesForPrediction(match)) {
      match.goalsA = "x";
      match.goalsB = "x";
      match.unroundedGoalsA = undefined;
      match.unroundedGoalsB = undefined;
      match.completeData = false;
      match.predictionsUnavailable = true;
      delete match.prediction;
      match.predictionOutcome = undefined;
      match.exactScore = false;
      match.profit = 0;
      match.omit = false;
    }
  }

  await flushPendingSshSnapshots();

  applyFixturePageFootyStatsFallback({
    match,
    preservedFormEntry,
    fixture,
  });

  await enrichMatchForFixturePageDisplay(match);

  match.headToHead = buildFixtureHeadToHead(fixture);
  match.seasonStats = await fetchFixtureSeasonStats(match);
  try {
    const strengthResponse = await fetch("/api/strength-rankings-lookup/");
    if (strengthResponse.ok) {
      const strength = lookupFixtureStrength(await strengthResponse.json(), {
        leagueId: match.leagueID,
        homeName: match.homeTeam,
        awayName: match.awayTeam,
      });
      match.homeStrength = strength.home;
      match.awayStrength = strength.away;
    }
  } catch (strengthError) {
    console.warn("Strength lookup unavailable", strengthError);
  }
  match.featuredFixtureId = featuredFixtureId;
  match.isFeaturedFree = isFeaturedFreeFixture(match.id, featuredFixtureId);

  return match;
}
