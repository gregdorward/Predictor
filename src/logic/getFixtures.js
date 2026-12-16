import { Fragment, lazy, Suspense, useState } from "react";
import ReactDOM from "react-dom";
import { orderedLeagues, leaguesReady } from "../App";
import { render, clearRender } from '../utils/render';
import { getForm } from "./getForm";
import { Fixture } from "../components/Fixture";
import AdSenseUnit from "../components/AdSenseUnit";
import { ADSENSE_SLOTS } from "../constants/adsense";
import { Button } from "../components/Button";
import { Slide } from "../components/Slider";
import Logo from "../components/Logo"
import { ThreeDots } from "react-loading-icons";
import BouncingDotsLoader from "../components/BouncingDots"
import { selectedOdds } from "../components/OddsRadio";
import { getPointsFromLastX } from "../utils/getPointsFromLastX";
import {
  getLeagueFixturesByLeagueId,
  applyCompetitionGoalDifference,
  applyCompetitionVenueForm,
  getRecentResultsCutoffUnix,
  evaluateResultsCache,
  isRebuiltResultsCacheComplete,
  trimLeagueResultsToWindow,
} from "../utils/leagueResultsAccess";
import { resolveMultiDivisionLeagueTables } from "../utils/multiDivisionLeagueTables";
import { resolveConferenceLeagueTeams } from "../components/competition/competitionLeagueTable";
import { apiGetUrl } from "../utils/apiUrl";
import { resolveFootyStatsLeagueId } from "../seo/competitionCatalog";
import { lookupFixtureStrength } from "./strengthRankings";
import { getFeaturedFixtureId } from "./featuredFreeFixture";
import { persistLeagueResults } from "../utils/persistLeagueResults";
import {
  persistLeagueAveragesForDate,
} from "../utils/leagueAverages";
import { applyBestFtOddsToMatch } from "./bestMatchOdds.js";
import { buildFirstScreenFixtures } from "./firstScreenFixtures";
import { decimalToFractional } from "../utils/oddsFormat.js";
import {
  buildThinLeagueFormSlices,
  limitFormRunToSeasonPlayed,
  sanitizeThinSeasonFormSide,
} from "../utils/seasonFormRun";
import {
  transformGroupStageTables,
  flattenGroupTables,
  GROUP_STAGE_LEAGUE_IDS,
} from "../utils/groupStageTables";
const LazyLeagueTable = lazy(() => import('../components/LeagueTable'));
const LazyLeagueTableExtrasPanel = lazy(() =>
  import('../components/LeagueTableExtrasPanel')
);
const LazyWorldCupKnockoutBracket = lazy(() =>
  import('../components/WorldCupKnockoutBracket')
);

export const WORLD_CUP_2026_LEAGUE_ID = 16494;

var fixtureResponse;
var fixtureArray = [];
export var matches = [];
export var resultedMatches = [];
export let arrayOfGames = [];

var league;
var leagueID;
var leagueGames = [];
export var leagueArray = [];
var leagueIdArray = [];
export let leagueInstance;
export let groupInstance;
export let allLeagueResultsArrayOfObjects = [];
export let uniqueLeagueIDs = [];
var lastThreeFormHome;
var lastThreeFormAway;
var lastFiveFormHome;
var lastFiveFormAway;
var lastSixFormHome;
var lastSixFormAway;
var lastTenFormHome;
var lastTenFormAway;
var leagueOrAll;
var formRunHome;
var formRunAway;
let WDLinLeagueHome;
let WDLinLeagueAway;
let HomeAverageGoals;
let homeAverageGoals;
let HomeAverageConceded;
let homeAverageConceded;
let AwayAverageGoals;
let awayAverageGoals;
let AwayAverageConceded;
let awayAverageConceded;
let paid = false;

export async function diff(a, b) {
  return parseFloat(a - b).toFixed(2);
}

export let allForm = [];
export let tableArray = [];
export let basicTableArray = [];
export let bespokeLeagueArray = [];
groupInstance = [];
leagueInstance = [];

async function convertTimestamp(timestamp) {
  let newDate = new Date(timestamp);
  let [day, month, year] = newDate.toLocaleDateString("en-US").split("/");

  let converted = `${year}-${day}-${month}`;

  return converted;
}
let groups = false;

export const API_FORM_ONLY_LEAGUE_IDS = [16494]; // World Cup 2026

export function shouldUseApiFormOnly(match) {
  return (
    API_FORM_ONLY_LEAGUE_IDS.includes(match.leagueID) &&
    match.matches_completed_minimum < 3
  );
}

export function shouldStoreApiFormWindows(leagueId, matchesCompletedMinimum) {
  return (
    API_FORM_ONLY_LEAGUE_IDS.includes(leagueId) &&
    matchesCompletedMinimum < 3
  );
}

// Minimal fields read by hydrateFormFromApi for short-term prediction inputs.
export function buildApiFormShortWindow(teamFormResponse, windowIndex, venue) {
  const stats = teamFormResponse?.data?.[windowIndex]?.stats;
  if (!stats) {
    return {};
  }
  const venueKey = venue === "home" ? "home" : "away";
  return {
    ScoredOverall: parseFloat(stats.seasonScoredNum_overall),
    ConcededOverall: parseFloat(stats.seasonConcededNum_overall),
    ScoredAverage: parseFloat(stats.seasonScoredAVG_overall),
    ConcededAverage: parseFloat(stats.seasonConcededAVG_overall),
    PlayedHome: parseFloat(stats.seasonMatchesPlayed_home),
    PlayedAway: parseFloat(stats.seasonMatchesPlayed_away),
    XGOverall: parseFloat(stats.xg_for_avg_overall),
    XGAgainstAvgOverall: parseFloat(stats.xg_against_avg_overall),
    AverageDangerousAttacksOverall: parseFloat(
      stats.dangerous_attacks_avg_overall
    ),
    AverageShotsOnTargetOverall: parseFloat(stats.shotsOnTargetAVG_overall),
    AverageShots: parseFloat(stats.shotsAVG_overall),
    AverageShotsHomeOrAway: parseFloat(stats[`shotsAVG_${venueKey}`]),
    AveragePossessionOverall: parseFloat(stats.possessionAVG_overall),
  };
}

// Minimal fields for rolling goal-diff chart in getStats.js.
export function buildApiFormChartWindow(teamFormResponse, windowIndex) {
  const stats = teamFormResponse?.data?.[windowIndex]?.stats;
  if (!stats) {
    return {};
  }
  return {
    ScoredOverall: parseFloat(stats.seasonScoredNum_overall),
    ConcededOverall: parseFloat(stats.seasonConcededNum_overall),
  };
}

export async function generateTables(a, leagueIdArray, allResults) {
  tableArray = [];
  basicTableArray = [];
  bespokeLeagueArray = [];
  groups = false;
  let i = 0;
  leagueArray.forEach(function (league) {
    let currentLeagueId = leagueIdArray[i];
    i++;
    leagueInstance = [];

    const hasSpecificTable = league?.data?.specific_tables?.[0]?.table;

    if (GROUP_STAGE_LEAGUE_IDS.includes(currentLeagueId)) {
      const groupTables = transformGroupStageTables(league, currentLeagueId);

      groupTables.forEach(({ id, group, table: groupInstance }) => {
        tableArray.push({ id, group, table: groupInstance });

        const basicElements = groupInstance.map((item) => ({
          LeagueID: item.LeagueID,
          Name: item.Name,
          Position: item.Position,
          GoalDifference: item.GoalDifference,
          Played: item.Played,
          Points: item.Points,
        }));
        basicTableArray.push({ id, group, table: basicElements });
      });
    } else if (
      currentLeagueId === 16504 &&
      league.data.specific_tables?.[0]?.groups?.length
    ) {
      const instances = league.data.specific_tables[0].groups;
      groups = true;

      instances.forEach((group) => {
        leagueInstance = [];
        for (let index = 0; index < group.table.length; index++) {
          let currentTeam = group.table[index];
          let last5;
          if (currentTeam.wdl_record.length < 5) {
            last5 = currentTeam.wdl_record
              .slice(`-${currentTeam.wdl_record.length}`)
              .toUpperCase();
          } else {
            last5 = currentTeam.wdl_record.slice(-5).toUpperCase();
          }
          const team = {
            LeagueID: currentLeagueId,
            Position: index + 1,
            Name: currentTeam.cleanName,
            ID: currentTeam.id,
            GroupName: group.name ? group.name : group.round,
            Played: currentTeam.matchesPlayed,
            Wins: currentTeam.seasonWins_overall,
            Draws: currentTeam.seasonDraws_overall,
            Losses: currentTeam.seasonLosses_overall,
            For: currentTeam.seasonGoals,
            Against:
              currentTeam.seasonConceded_home +
              currentTeam.seasonConceded_away,
            GoalDifference: currentTeam.seasonGoalDifference,
            Form: last5,
            LastXPoints: getPointsFromLastX(last5.split("")),
            Points: currentTeam.points,
            wdl: currentTeam.wdl_record,
            seasonGoals: currentTeam.seasonGoals,
            seasonConceded: currentTeam.seasonConceded,
          };
          leagueInstance.push(team);
        }
        bespokeLeagueArray.push({
          id: currentLeagueId,
          group: group.name ? group.name : group.round,
          table: leagueInstance,
        });
        let basicElements = leagueInstance.map((item) => ({
          LeagueID: item.LeagueID,
          Name: item.Name,
          Position: item.Position,
          GoalDifference: item.GoalDifference,
          Played: item.Played,
          Points: item.Points,
        }));
        basicTableArray.push({ id: currentLeagueId, table: basicElements });
      });
    } else if (
      currentLeagueId !== 12933 &&
      hasSpecificTable
    ) {
      for (
        let index = 0;
        index < league.data.specific_tables[0].table.length;
        index++
      ) {
        let currentTeam = league.data.specific_tables[0].table[index];
        let last5;
        const wdlRecord = currentTeam.wdl_record || "";
        if (wdlRecord.length < 5) {
          last5 = wdlRecord
            .slice(`-${wdlRecord.length}`)
            .toUpperCase();
        } else {
          last5 = wdlRecord.slice(-5).toUpperCase();
        }
        const team = {
          LeagueID: currentLeagueId,
          Position: index + 1,
          Name: currentTeam.cleanName,
          ID: currentTeam.id,
          Played: currentTeam.matchesPlayed,
          Wins: currentTeam.seasonWins_overall,
          Draws: currentTeam.seasonDraws_overall,
          Losses: currentTeam.seasonLosses_overall,
          For: currentTeam.seasonGoals,
          Against:
            currentTeam.seasonConceded_home + currentTeam.seasonConceded_away,
          GoalDifference: currentTeam.seasonGoalDifference,
          Form: last5,
          LastXPoints: getPointsFromLastX(last5.split("")),
          Points: currentTeam.points,
          wdl: wdlRecord,
          seasonGoals: currentTeam.seasonGoals,
          seasonConceded: currentTeam.seasonConceded,
          zone:
            currentTeam.zone.name !== null
              ? currentTeam.zone.name
              : "mid-table",
        };
        leagueInstance.push(team);
      }

      tableArray.push({ id: currentLeagueId, table: leagueInstance });
      let basicElements = leagueInstance.map((item) => ({
        LeagueID: item.LeagueID,
        Name: item.Name,
        Position: item.Position,
        GoalDifference: item.GoalDifference,
        Played: item.Played,
        Points: item.Points,
        Zone: item.zone,
      }));
      basicTableArray.push({ id: currentLeagueId, table: basicElements });
    } else if (league.data.league_table === null) {
      for (
        let index = 0;
        index < league.data.all_matches_table_overall.length;
        index++
      ) {
        let currentTeam = league.data.all_matches_table_overall[index];
        const wdlRecord = currentTeam.wdl_record || "";
        let last5 = "N/A";
        if (wdlRecord.length) {
          last5 =
            wdlRecord.length < 5
              ? wdlRecord.slice(-wdlRecord.length).toUpperCase()
              : wdlRecord.slice(-5).toUpperCase();
        }
        const team = {
          LeagueID: currentLeagueId,
          Position: index + 1,
          Name: currentTeam.cleanName,
          ID: currentTeam.id,
          Played: currentTeam.matchesPlayed,
          Wins: currentTeam.seasonWins_overall,
          Draws: currentTeam.seasonDraws_overall,
          Losses: currentTeam.seasonLosses_overall,
          For: currentTeam.seasonGoals,
          Against:
            currentTeam.seasonConceded_home + currentTeam.seasonConceded_away,
          GoalDifference: currentTeam.seasonGoalDifference,
          Form: last5,
          LastXPoints: getPointsFromLastX(last5.split("")),
          Points: currentTeam.points,
          wdl: currentTeam.wdl_record,
          seasonGoals: currentTeam.seasonGoals,
          seasonConceded: currentTeam.seasonConceded,
        };
        leagueInstance.push(team);
      }
      tableArray.push({ id: currentLeagueId, table: leagueInstance });
      let basicElements = leagueInstance.map((item) => ({
        LeagueID: item.LeagueID,
        Name: item.Name,
        Position: item.Position,
        GoalDifference: item.GoalDifference,
        Played: item.Played,
        Points: item.Points,
      }));
      basicTableArray.push({ id: currentLeagueId, table: basicElements });
    }
  });
}

function isWithin48Hours(targetDate) {
  const now = new Date(); // Current date and time
  const timeDifference = targetDate.getTime() - now.getTime(); // Difference in milliseconds
  const fortyEightHoursInMs = 48 * 60 * 60 * 1000; // 48 hours in milliseconds
  // Check if the target date is within the next 48 hours (positive difference)
  // OR within the past 48 hours (negative difference, but absolute value less than 48 hours).
  return Math.abs(timeDifference) <= fortyEightHoursInMs;
}

const openLeagueTables = new Set();

export async function renderTable(index, results, id) {
  const containerId = `leagueName${id}`;

  if (openLeagueTables.has(id)) {
    clearRender(containerId);
    openLeagueTables.delete(id);
    return;
  }

  let league;
  //World cup table rendering

  const nowInSeconds = Math.floor(Date.now() / 1000); // Current time in seconds
  const twoWeeksAgo = nowInSeconds - 14 * 24 * 60 * 60; // Two week ago in seconds  console.log(oneWeekAgo)

  const leagueFixtures = getLeagueFixturesByLeagueId(
    allLeagueResultsArrayOfObjects,
    id
  );

  let mostRecentGames = leagueFixtures.filter(
    (result) => result.date_unix >= twoWeeksAgo
  );

  if (id !== 16504 && id !== 14236 && !GROUP_STAGE_LEAGUE_IDS.includes(id)) {
    const leagueTable = tableArray.filter((table) => table.id === id);

    if (!leagueTable[0]?.table) {
      return;
    }

    league = leagueTable[0].table;

    let statistics;
    let leagueStatistics = await fetch(
      `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}leagueStats/${id}`
    );
    await leagueStatistics.json().then((stats) => {
      statistics = stats.data;
    });
    console.log(league)
    if (league !== undefined) {
      openLeagueTables.add(id);
      render(
        <Suspense fallback={<div>Loading game statistics...</div>}>
          <LazyLeagueTable
            Teams={league}
            Id={id}
            Stats={statistics}
            Key={`League${index}`}
            GamesPlayed={statistics.game_week}
            Results={mostRecentGames}
            Date={todaysDateString}
          // mostRecentGameweek={mostRecentGameweek}
          />
        </Suspense>,
        containerId
      );
    }
  } else if (GROUP_STAGE_LEAGUE_IDS.includes(id)) {
    const groups = tableArray.filter((table) => table.id === id);


    // 1. Fetch statistics once
    let leagueStatistics = await fetch(`${process.env.NEXT_PUBLIC_EXPRESS_SERVER}leagueStats/${id}`);
    const statsJson = await leagueStatistics.json();
    const statistics = statsJson.data;

    // 2. Map the groups into an array of JSX elements
    const allGroupTeams = flattenGroupTables(groups);

    const allGroupTables = groups.map((group, groupIndex) => {
      return (
        <>
          <h3 className="GroupName">{group.group || group.name || group.round}</h3>
          <Suspense fallback={<div>Loading group...</div>}>
            <LazyLeagueTable
              Teams={group.table}
              Id={id}
              Key={`LeagueGroup${id}-${groupIndex}`}
              standingsOnly
              hideGroupHeader
            />
          </Suspense>
        </>
      );
    });

    openLeagueTables.add(id);
    render(
      <>
        {allGroupTables}
        {id === WORLD_CUP_2026_LEAGUE_ID && (
          <Suspense fallback={<div>Loading knockout bracket...</div>}>
            <LazyWorldCupKnockoutBracket tournamentId={16} seasonId={58210} />
          </Suspense>
        )}
        <Suspense fallback={<div>Loading league statistics...</div>}>
          <LazyLeagueTableExtrasPanel
            Stats={statistics}
            allTeams={allGroupTeams}
            Id={id}
            Results={mostRecentGames}
            Date={todaysDateString}
          />
        </Suspense>
      </>,
      containerId
    );
  } else if (Number(id) === 16504) {
    const leagueIndex = leagueIdArray.findIndex(
      (leagueId) => Number(leagueId) === Number(id)
    );
    const leaguePayload = leagueIndex >= 0 ? leagueArray[leagueIndex] : null;
    const teams = resolveConferenceLeagueTeams(
      id,
      bespokeLeagueArray,
      leaguePayload
    );

    if (!teams.length) {
      return;
    }

    let statistics;
    let leagueStatistics = await fetch(
      `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}leagueStats/${id}`
    );
    await leagueStatistics.json().then((stats) => {
      statistics = stats.data;
    });

    openLeagueTables.add(id);
    render(
      <Suspense fallback={<div>Loading game statistics...</div>}>
        <LazyLeagueTable
          Teams={teams}
          Stats={statistics}
          Id={id}
          Key={`League${index}`}
          GamesPlayed={statistics.game_week}
          Results={mostRecentGames}
          Date={todaysDateString}
        />
      </Suspense>,
      containerId
    );
  } else {
    const multiDivision = resolveMultiDivisionLeagueTables(bespokeLeagueArray, id);
    if (!multiDivision) {
      return;
    }

    const { leagueTable1, leagueTable2, divisionName1, divisionName2 } =
      multiDivision;

    let statistics;
    let leagueStatistics = await fetch(
      `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}leagueStats/${id}`
    );
    await leagueStatistics.json().then((stats) => {
      statistics = stats.data;
    });

    if (leagueTable1 !== undefined && leagueTable2 !== undefined) {
      openLeagueTables.add(id);
      render(
        <>
          <Suspense fallback={<div>Loading game statistics...</div>}>
            <LazyLeagueTable
              Teams={leagueTable1}
              Stats={statistics}
              Id={id}
              Division={divisionName1}
              Key={`League${index}${divisionName1}`}
              GamesPlayed={statistics.game_week}
              Results={mostRecentGames}
            />
            <LazyLeagueTable
              Teams={leagueTable2}
              Division={divisionName2}
              Stats={statistics}
              Id={id}
              Key={`League${index}${divisionName1}`}
              GamesPlayed={statistics.game_week}
              Results={mostRecentGames}

            />
          </Suspense>
        </>,
        containerId
      );
    }
  }
}

const convertToDecimalOdds = (probability) => {
  // Ensure the value is within a valid range and not zero
  if (probability <= 0) return "N/A";
  if (probability > 1) return 1.00; // Probability cannot exceed 100%

  const odds = 1 / probability;

  // Return as a number rounded to 2 decimal places
  return parseFloat(odds.toFixed(2));
};

async function createFixture(match, result, mockBool) {
  let homeFraction;
  let awayFraction;
  let drawFraction;
  let bttsFraction;
  let over25Fraction;

  if (selectedOdds === "Fractional odds") {
    if (match.homeOdds < 1) {
      match.homeOdds = convertToDecimalOdds(match.homeOdds)
      match.drawOdds = convertToDecimalOdds(match.drawOdds)
      match.awayOdds = convertToDecimalOdds(match.awayOdds)
    }
    if (match.homeOdds !== 0 && match.awayOdds !== 0) {
      if (match.homeOdds === 0.1 && match.awayOdds === 0.1) {
        match.homeOdds = 3;
        match.awayOdds = 3;
      }

      try {
        homeFraction = decimalToFractional(match.homeOdds);
        awayFraction = decimalToFractional(match.awayOdds);
        drawFraction = decimalToFractional(match.drawOdds);
      } catch (error) {
        console.log(error);
      }
    } else {
      homeFraction = "N/A";
      awayFraction = "N/A";
    }

    if (match.bttsOdds !== 0) {
      try {
        bttsFraction = decimalToFractional(match.bttsOdds);
      } catch (error) {
        console.log(error);
      }
    } else {
      bttsFraction = "N/A";
    }

    if (match.over25Odds !== 0 && match.over25Odds) {
      try {
        over25Fraction = decimalToFractional(match.over25Odds);
      } catch (error) {
        console.log(error);
      }
    } else {
      over25Fraction = "N/A";
    }
  } else if (selectedOdds === "Decimal odds") {
    if (match.homeOdds < 1) {
      match.homeOdds = convertToDecimalOdds(match.homeOdds)
      match.drawOdds = convertToDecimalOdds(match.drawOdds)
      match.awayOdds = convertToDecimalOdds(match.awayOdds)
    }
    homeFraction = match.homeOdds;
    awayFraction = match.awayOdds;
    drawFraction = match.drawOdds;




    if (match.bttsOdds !== 0) {
      bttsFraction = match.bttsOdds;
    } else {
      bttsFraction = "N/A";
    }

    if (match.over25Odds !== 0 && match.over25Odds) {
      over25Fraction = match.over25Odds;
    } else {
      over25Fraction = "N/A";
    }

  }
  match.omit = false;
  match.homeTeamWinsPercentage = match.homeTeamWinPercentage;
  match.homeTeamLossesPercentage = match.homeTeamLossPercentage;
  match.homeTeamDrawsPercentage = match.homeTeamDrawPercentage;

  match.awayTeamWinsPercentage = match.awayTeamWinPercentage;
  match.awayTeamLossesPercentage = match.awayTeamLossPercentage;
  match.awayTeamDrawsPercentage = match.awayTeamDrawPercentage;
  match.fractionHome = homeFraction;
  match.fractionAway = awayFraction;
  match.fractionDraw = drawFraction;
  match.bttsFraction = bttsFraction;
  match.over25Fraction = over25Fraction;

  match.game = match.homeTeam + " v " + match.awayTeam;
}

export function RenderAllFixtures(props) {
  // 1. Destructure props. Use a different name if you plan to reassign.
  const { matches: rawMatches, isProbability, setIsProbability, userDetail } = props;

  let displayMatches; // Use 'let' so we can assign it below
  let uncappedFixtures;
  let capped = false;
  let paid = userDetail?.isPaid || false;
  const fullGameListLength = rawMatches.length; // 174

  // Keep filter-omitted matches in the list (greyed via .individualFixturetrue);
  // they stay out of ROI via omit checks in getScorePredictions.
  const activeTipGames = rawMatches.filter((match) => match.omit === false);
  const totalVisible = activeTipGames.length;

  console.log(`Total games: ${fullGameListLength}`);
  console.log(`Active tips (not greyed): ${totalVisible}`);

  const displayPool = rawMatches;
  const originalLength = displayPool.length;
  let newLength;

  // Full board for everyone — predictions are metered per fixture, not the list.
  displayMatches = displayPool;
  uncappedFixtures = displayPool;
  newLength = displayMatches.length;
  capped = false;

  // 4. Calculate unique league IDs using the processed list
  uniqueLeagueIDs = [...new Set(displayMatches.map(match => match.leagueID))];

  const featuredFixtureId = getFeaturedFixtureId(
    uncappedFixtures,
    orderedLeagues
  );

  return (
    <>
      <AdSenseUnit
        slot={ADSENSE_SLOTS.HORIZONTAL_DISPLAY}
        placementId="home-above-list"
      />
      <Fixture
        isProbability={isProbability}
        setIsProbability={setIsProbability}
        fixtures={displayMatches} // Pass the processed list
        uncappedFixtures={uncappedFixtures}
        featuredFixtureId={featuredFixtureId}
        result={props.result}
        mock={false}
        className={"individualFixture"}
        paid={paid}
        capped={capped}
        originalLength={originalLength}
        newLength={newLength}
        stats={props.stats}
        handleToggleTip={props.handleToggleTip}
        userTips={props.userTips}
        fullGameListLength={fullGameListLength}
        totalVisible={totalVisible}
      />
    </>
  );
}
//     document.getElementById("FixtureContainer")

var myHeaders = new Headers();
myHeaders.append("Origin", "https://gregdorward.github.io");

let fixturesLoadPromise = null;

export let dynamicDate;
export let dynamicFormDateKey;
let todaysDateString;

function yieldToMain() {
  return new Promise((resolve) => {
    if (typeof scheduler !== "undefined" && typeof scheduler.yield === "function") {
      scheduler.yield().then(resolve);
      return;
    }
    setTimeout(resolve, 0);
  });
}

export async function generateFixtures(
  day,
  date,
  selectedOdds,
  footyStatsFormattedDate,
  current,
  todaysDate,
  dateSS,
  unformattedDate,
  handleGetPredictions,
  onUpdate
) {
  if (fixturesLoadPromise) {
    return fixturesLoadPromise;
  }

  fixturesLoadPromise = (async () => {
    await leaguesReady;

    openLeagueTables.clear();
    todaysDateString = todaysDate;
    console.log("Generating fixtures for date: ", date);

    const isYouthOrReserveTeam = (name) => {
      const lowered = name.toLowerCase().trim();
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
        lowered.endsWith(" b") ||  // only match "Team B", not "FBK Balkan"
        lowered.endsWith(" ii")    // match "Team II"
      );
    };
    // Reset before each date load so GameStats stat website lookups cannot match stale games.
    // This lookup is only needed when a match is opened, so it runs alongside the board.
    arrayOfGames = [];
    const scheduledEventsTask = fetch(apiGetUrl(`scheduledEvents/${dateSS}`))
      .then(res => res.json())
      .then(games => {
        if (!Array.isArray(games)) return;
        games.forEach((game) => {
          const homeName = game.homeTeam || "";
          const awayName = game.awayTeam || "";
          if (isYouthOrReserveTeam(homeName) || isYouthOrReserveTeam(awayName)) {
            return;
          }
          if(game.homeId === 5543 || game.awayId === 5543) {
            return;
          }

          // Populating the same local variable you had before
          arrayOfGames.push({
            homeTeam: game.homeTeam,
            homeId: game.homeId ?? null,
            awayTeam: game.awayTeam,
            awayId: game.awayId ?? null,
            id: game.id,
            time: game.time,
            homeGoals: game.homeScore ?? "-",
            awayGoals: game.awayScore ?? "-",
            roundName: game.roundName ?? null,
          });
        });

        // Optional: If you have a specific function that needs arrayOfGames, 
        // call it here: proceedWithGames(arrayOfGames);
        console.log("Industry leading stat website data processed in background.");
      })
      .catch(error => {
        console.error("Background fetch error:", error);
      });
    // render(
    //   <div>
    //     <div className="LoadingText">
    //       Loading all league, fixture & form data, please be patient...
    //     </div>
    //     <ThreeDots className="MainLoading" height="3em" fill="#fe8c00" />
    //   </div>,
    //   "Loading"
    // );

    // render(
    //   <div>
    //     <div className="LogoAndText"><Logo className="LoadingLogo"></Logo>
    //       <h1 className="LogoSubHeading"> Football stats <br />Tips <br />Multi-builders <br />Unparalleled insight</h1>
    //     </div>
    //     <div className="LoadingText">
    //       Loading all league, fixture & form data. Depending on the number of fixtures, this can take some time...
    //     </div>
    //     <BouncingDotsLoader />
    //   </div>,
    //   "Loading"
    // );

    //cleanup if different day is selected
    // render(
    //   <div></div>,
    //   "GeneratePredictions"
    // );
    // render(<div></div>, "MultiPlaceholder");

    async function calculateDate(dateString) {
      const day = dateString.getDate();
      const month = dateString.getMonth() + 1;
      const year = dateString.getFullYear();
      return [`${month}${day}${year}`, `${year}-${month}-${day}`];
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const selectedStart = new Date(unformattedDate);
    selectedStart.setHours(0, 0, 0, 0);

    let leaguesDate = todaysDate;
    if (selectedStart > todayStart) {
      [leaguesDate] = await calculateDate(new Date());
    }

    const url = apiGetUrl(`matches/${footyStatsFormattedDate}`);
    const formUrl = apiGetUrl(`form/${date}`);
    dynamicDate = unformattedDate;
    dynamicFormDateKey = date;

    matches = [];
    fixtureArray = [];
    let firstScreen = [];

    function publish(complete = false) {
      if (typeof onUpdate !== "function") return;
      const builtIds = new Set(matches.map((match) => String(match.id)));
      const pending = complete
        ? []
        : firstScreen.filter((match) => !builtIds.has(String(match.id)));
      const next = pending.length ? matches.concat(pending) : matches.slice();
      try {
        onUpdate(next, { complete });
      } catch (error) {
        console.error("Fixture update failed", error);
      }
    }

    const leaguePromise = fetch(apiGetUrl(`leagues/${leaguesDate}`));
    const formPromise = fetch(formUrl);
    const resultsPromise = fetch(apiGetUrl(`results`));

    // render(<div></div>, "FixtureContainer");

    fixtureResponse = await fetch(url);

    let fixturesBody = null;
    try {
      fixturesBody = await fixtureResponse.json();
    } catch (parseErr) {
      console.warn("Matches API returned non-JSON body", fixtureResponse.status, parseErr);
    }
    if (fixturesBody?.error) {
      console.warn("Matches API error:", fixturesBody.error, fixtureResponse.status);
    }
    fixtureArray = Array.isArray(fixturesBody?.data) ? fixturesBody.data : [];
    const footyStatsUnavailable =
      !fixtureResponse.ok || fixturesBody == null || Boolean(fixturesBody?.error);

    if (footyStatsUnavailable) {
      console.warn(
        "Match feed unavailable:",
        fixtureResponse.status,
        fixturesBody?.error || "empty or invalid response"
      );
      clearRender("GeneratePredictions");
      const empty = [];
      empty.feedUnavailable = true;
      return empty;
    }

    firstScreen = buildFirstScreenFixtures(fixtureArray, orderedLeagues);
    if (firstScreen.length) {
      publish(false);
      await yieldToMain();
    }

    let form;
    let formArray = [];
    allForm = [];
    let isFormStored;
    let isStoredLocally;
    let leaguesStored = false;
    let resultsWereRebuilt = false;
    league = await leaguePromise;
    let storedForm = await formPromise;
    if (storedForm.status === 201 || storedForm.status === 200) {
      const form = await storedForm.json();
      formArray = Array.isArray(form?.allForm) ? form.allForm : [];
      isFormStored = formArray.length > 0;
      isStoredLocally = isFormStored;
      // Cap stale LastFiveForm that still carry previous-season formRun padding.
      allForm = formArray
        .filter((entry) => entry?.home && entry?.away && entry?.id != null)
        .map((entry) => {
        if (entry?.home?.[2]) {
          sanitizeThinSeasonFormSide(entry.home[2]);
        }
        if (entry?.away?.[2]) {
          sanitizeThinSeasonFormSide(entry.away[2]);
        }
        return entry;
      });
    } else {
      isFormStored = false;
      isStoredLocally = false;
    }

    leagueIdArray = [];
    for (let i = 0; i < orderedLeagues.length; i++) {
      leagueID = orderedLeagues[i].element.id;
      leagueIdArray.push(leagueID);
    }

    const leaguePositionsByLeagueId = Object.create(null);
    leagueArray = [];

    let allLeagueResults;

    allLeagueResults = await resultsPromise;

    const resultsCacheOk =
      league.status === 200 &&
      (allLeagueResults.status === 201 || allLeagueResults.status === 200);

    let leaguesToFetch = null;

    if (resultsCacheOk) {
      const cachedBody = await allLeagueResults.json();
      const cachedGames = Array.isArray(cachedBody)
        ? cachedBody
        : Array.isArray(cachedBody?.data)
          ? cachedBody.data
          : [];
      const cacheEval = evaluateResultsCache(cachedGames, orderedLeagues);

      if (cacheEval.complete) {
        console.log("Using cached league results");
        await league.json().then((leagues) => {
          leagueArray = Array.from(leagues.leagueArray);
        });

        const cutoffUnix = getRecentResultsCutoffUnix();
        allLeagueResultsArrayOfObjects = trimLeagueResultsToWindow(
          Array.from(cachedGames),
          cutoffUnix
        );
        leaguesStored = true;
        generateTables(
          leagueArray,
          leagueIdArray,
          allLeagueResultsArrayOfObjects
        );
      } else if (cacheEval.usable && cacheEval.missingLeagues.length > 0) {
        console.log(
          `Cache missing ${cacheEval.missingIds.length} leagues - fetching incrementally`
        );
        await league.json().then((leagues) => {
          leagueArray = Array.from(leagues.leagueArray);
        });

        const cutoffUnix = getRecentResultsCutoffUnix();
        const requiredIdSet = new Set(
          orderedLeagues.map((entry) => String(entry.element.id))
        );
        allLeagueResultsArrayOfObjects = trimLeagueResultsToWindow(
          cachedGames.filter((entry) => requiredIdSet.has(String(entry.id))),
          cutoffUnix
        );
        leaguesStored = true;
        leaguesToFetch = cacheEval.missingLeagues;
        generateTables(
          leagueArray,
          leagueIdArray,
          allLeagueResultsArrayOfObjects
        );
      } else {
        console.log(
          "Cached results stale or mismatched current seasons - rebuilding"
        );
        allLeagueResults = { status: 404 };
      }
    }

    const needsResultsFetch =
      leaguesToFetch ||
      !resultsCacheOk ||
      allLeagueResults.status === 404;

    if (needsResultsFetch) {
      const isIncrementalFetch = Boolean(leaguesToFetch);
      if (!isIncrementalFetch) {
        allLeagueResultsArrayOfObjects = [];
      }
      console.log(
        isIncrementalFetch
          ? "Fetching missing league results"
          : "Rebuilding league results cache"
      );
      let footyStatsRateLimited = false;

      if (league.status === 200) {
        try {
          const leaguesPayload = await league.json();
          if (
            Array.isArray(leaguesPayload?.leagueArray) &&
            leaguesPayload.leagueArray.length > 0
          ) {
            leagueArray = leaguesPayload.leagueArray;
            leaguesStored = true;
          }
        } catch (parseErr) {
          console.warn("Failed to parse bundled leagues payload:", parseErr);
        }
      }

      if (leagueArray.length === 0) {
        console.log("Fetching league tables individually");
        for (let i = 0; i < orderedLeagues.length; i++) {
          league = await fetch(
            apiGetUrl(`tables/${orderedLeagues[i].element.id}/${leaguesDate}`)
          );
          // eslint-disable-next-line no-loop-func
          await league.json().then((table) => {
            leagueArray.push(table);
          });
          leaguesStored = false;
        }
      }

      const targetDate = getRecentResultsCutoffUnix();
      const leaguesForFixtureFetch = leaguesToFetch ?? orderedLeagues;

      for (const orderedLeague of leaguesForFixtureFetch) {
        if (footyStatsRateLimited) {
          break;
        }

        let fixtures = await fetch(
          apiGetUrl(`leagueFixtures/${orderedLeague.element.id}`)
        );

        let games = await fixtures.json();
        if (games?.error) {
          console.warn(
            `leagueFixtures ${orderedLeague.element.id}:`,
            games.error
          );
          if (String(games.error).toLowerCase().includes("rate limit")) {
            footyStatsRateLimited = true;
          }
          continue;
        }
        if (!Array.isArray(games?.data)) {
          console.warn(
            `leagueFixtures ${orderedLeague.element.id}: missing data array`
          );
          continue;
        }

        let gamesFiltered;
        const pager = games.pager;
        if (pager && pager.current_page < pager.max_page) {
          const page2 = await fetch(
            apiGetUrl(`leagueFixtures/${orderedLeague.element.id}?page=2`)
          );
          let page2Data = await page2.json();

          const page2Games = Array.isArray(page2Data?.data) ? page2Data.data : [];
          const gamesConcat = games.data.concat(page2Games);
          const gamesConcatFiltered = gamesConcat.filter(
            (game) => game.status === "complete"
          );

          let mostRecentResults = gamesConcatFiltered.filter(
            (game) => game.date_unix > targetDate
          );
          let sorted = mostRecentResults.sort(
            (a, b) => a.date_unix - b.date_unix
          );
          gamesFiltered = sorted.slice(-600);
        } else {
          const completed = games.data.filter(
            (game) => game.status === "complete"
          );
          const mostRecentResults = completed.filter(
            (game) => game.date_unix > targetDate
          );
          gamesFiltered = mostRecentResults
            .sort((a, b) => a.date_unix - b.date_unix)
            .slice(-600);
        }

         
        const shortenedResults = gamesFiltered.map(
          ({
            home_name,
            away_name,
            homeGoalCount,
            awayGoalCount,
            home_ppg,
            away_ppg,
            date_unix,
            team_a_xg,
            team_b_xg,
            odds_ft_1,
            odds_ft_2,
            odds_ft_x,
            team_a_shots,
            team_b_shots,
            team_a_corners,
            team_b_corners,
            team_a_shotsOnTarget,
            team_b_shotsOnTarget,
            team_a_fouls,
            team_b_fouls,
            team_a_red_cards,
            team_b_red_cards,
            team_a_possession,
            team_b_possession,
            team_a_dangerous_attacks,
            team_b_dangerous_attacks,
            pre_match_teamA_overall_ppg,
            pre_match_teamB_overall_ppg,
            game_week,
            homeGoals_timings,
            awayGoals_timings,
            goal_timings_recorded,
            pens_recorded,
            team_a_penalties_won,
            team_b_penalties_won,
            status,
          }) => ({
            home_name,
            away_name,
            homeGoalCount,
            awayGoalCount,
            home_ppg,
            away_ppg,
            date_unix,
            team_a_xg,
            team_b_xg,
            odds_ft_1,
            odds_ft_2,
            odds_ft_x,
            team_a_shots,
            team_b_shots,
            team_a_corners,
            team_b_corners,
            team_a_shotsOnTarget,
            team_b_shotsOnTarget,
            team_a_fouls,
            team_b_fouls,
            team_a_red_cards,
            team_b_red_cards,
            team_a_possession,
            team_b_possession,
            team_a_dangerous_attacks,
            team_b_dangerous_attacks,
            pre_match_teamA_overall_ppg,
            pre_match_teamB_overall_ppg,
            game_week,
            homeGoals_timings,
            awayGoals_timings,
            goal_timings_recorded,
            pens_recorded,
            team_a_penalties_won,
            team_b_penalties_won,
            status,
          })
        );

        let leagueObj = {
          name: orderedLeague.name,
          id: orderedLeague.element.id,
          fixtures: shortenedResults,
        };

        allLeagueResultsArrayOfObjects.push(leagueObj);
      }
      if (footyStatsRateLimited) {
        console.warn(
          "Results rebuild hit industry leading stat website rate limit - keeping partial results for this session only"
        );
      }
      if (allLeagueResultsArrayOfObjects.length > 0) {
        generateTables(
          leagueArray,
          leagueIdArray,
          allLeagueResultsArrayOfObjects
        );
        if (
          isRebuiltResultsCacheComplete(
            allLeagueResultsArrayOfObjects,
            orderedLeagues
          )
        ) {
          resultsWereRebuilt = true;
        } else {
          console.warn(
            "Skipping S3 persist - rebuilt league results cache is incomplete"
          );
        }
      }
    }

    async function saveLeaguesIfNeeded() {
      if (leaguesStored || leagueArray.length === 0) {
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}leagues/${leaguesDate}`,
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ leagueArray }),
          }
        );

        if (!response.ok) {
          console.error(
            `Failed to save leagues for ${leaguesDate}:`,
            response.status
          );
        }
      } catch (error) {
        console.error(`Error saving leagues for ${leaguesDate}:`, error);
      }
    }

    let teamPositionPrefix;

    async function getPrefix(position) {
      switch (position) {
        case 1:
        case 21:
        case 31:
        case 41:
          teamPositionPrefix = "st";
          break;
        case 2:
        case 22:
        case 32:
        case 42:
          teamPositionPrefix = "nd";
          break;
        case 3:
        case 23:
        case 33:
        case 43:
          teamPositionPrefix = "rd";
          break;
        case 4:
        case 5:
        case 6:
        case 7:
        case 8:
        case 9:
        case 10:
        case 11:
        case 12:
        case 13:
        case 14:
        case 15:
        case 16:
        case 17:
        case 18:
        case 19:
        case 20:
        case 24:
        case 25:
        case 26:
        case 27:
        case 28:
        case 29:
        case 30:
        case 34:
        case 35:
        case 36:
        case 37:
        case 38:
        case 39:
        case 40:
        case 44:
        case 45:
        case 46:
        case 47:
        case 48:
          teamPositionPrefix = "th";
          break;
        default:
          break;
      }
      return teamPositionPrefix;
    }

    // Helper to get leagueInstance length
    function getLeagueInstanceLength(data) {
      if (data.league_table !== null) {
        return data.league_table.length;
      }
      return data.all_matches_table_overall.length;
    }

    for (let i = 0; i < leagueArray.length; i++) {
      const positionsForLeague = [];
      const tableLeagueId = leagueIdArray[i];
      let leagueInstance;
      let homeLeague;
      let awayLeague;

      if (leagueArray[i].data.league_table !== null) {
        leagueInstance = leagueArray[i].data.league_table;
        homeLeague = leagueArray[i].data.all_matches_table_home;
        awayLeague = leagueArray[i].data.all_matches_table_away;
      } else {
        leagueInstance = leagueArray[i].data.all_matches_table_overall;
        homeLeague = leagueArray[i].data.all_matches_table_home;
        awayLeague = leagueArray[i].data.all_matches_table_away;
      }

      for (let x = 0; x < leagueInstance.length; x++) {
        let regularSeason = leagueArray[i].data.specific_tables.find(
          (season) =>
            season.round === "Regular Season" ||
            season.round === "2027" ||
            season.round === "2026/2027" ||
            season.round === "Apertura" ||
            season.round === "1st Phase" ||
            season.round === "2026" ||
            season.round === "-1"
        );
        let string;

        if (regularSeason !== undefined && regularSeason.table) {
          string = regularSeason.table[x];
          homeLeague = leagueArray[i].data.all_matches_table_home;
          awayLeague = leagueArray[i].data.all_matches_table_away;
        } else {
          string = leagueArray[i].data.all_matches_table_overall[x];
          homeLeague = leagueArray[i].data.all_matches_table_home;
          awayLeague = leagueArray[i].data.all_matches_table_away;
        }

        let stringHome = homeLeague[x];
        let stringAway = awayLeague[x];

        if (string) {
          positionsForLeague.push({
            name: string.cleanName,
            position: x + 1,
            rawPosition: x + 1,
            homeFormName: stringHome ? stringHome.cleanName : string.cleanName,
            awayFormName: stringAway ? stringAway.cleanName : string.cleanName,
            homeSeasonWinPercentage: stringHome
              ? stringHome.seasonWins
              : string.seasonWins,
            awaySeasonWinPercentage: stringAway
              ? stringAway.seasonWins
              : string.seasonWins,
            homeSeasonLossPercentage: stringHome
              ? stringHome.seasonLosses_home
              : string.seasonLosses_home,
            awaySeasonLossPercentage: stringAway
              ? stringAway.seasonLosses_away
              : string.seasonLosses_away,
            homeSeasonDrawPercentage: stringHome
              ? stringHome.seasonDraws
              : string.seasonDraws,
            awaySeasonDrawPercentage: stringAway
              ? stringAway.seasonDraws
              : string.seasonDraws,
            homeSeasonMatchesPlayed: stringHome
              ? stringHome.matchesPlayed
              : string.matchesPlayed,
            awaySeasonMatchesPlayed: stringAway
              ? stringAway.matchesPlayed
              : string.matchesPlayed,
            ppg: string.points / string.matchesPlayed,
            wdl: string.wdl_record ? string.wdl_record : "",
            played: string.matchesPlayed,
            seasonGoals: string.seasonGoals,
            seasonConceded: string.seasonConceded,
          });
        }
      }

      if (tableLeagueId != null) {
        leaguePositionsByLeagueId[String(tableLeagueId)] = positionsForLeague;
      }
    }

    let previousLeagueName;

    if(fixtureArray.length === 0) {
      await saveLeaguesIfNeeded();
      console.log("No fixtures found for this date.");
      clearRender("GeneratePredictions");
      return [];
    }

    clearRender("GeneratePredictions");

    let strengthLookup = null;
    try {
      const strengthResponse = await fetch("/api/strength-rankings-lookup/");
      if (strengthResponse.ok) strengthLookup = await strengthResponse.json();
    } catch (strengthError) {
      console.warn("Strength lookup unavailable", strengthError);
    }

    for (let i = 0; i < orderedLeagues.length; i++) {
      leagueID = orderedLeagues[i].element.id;
      leagueGames = fixtureArray.filter(
        (game) =>
          resolveFootyStatsLeagueId(game.competition_id) ===
          orderedLeagues[i].element.id
      );

      const builtBeforeLeague = matches.length;
      for (const fixture of leagueGames) {
        const unixTimestamp = fixture.date_unix;
        const milliseconds = unixTimestamp * 1000;
        const dateObject = new Date(milliseconds);
        let match = {};
        if (orderedLeagues[i].name !== previousLeagueName) {
          match.leagueName = orderedLeagues[i].name;
          match.leagueDesc = orderedLeagues[i].name;
          match.leagueIndex = i;
          match.leagueID = leagueID;
        } else {
          match.leagueName = null;
          match.leagueDesc = orderedLeagues[i].name;
          match.leagueIndex = i;
          match.leagueID = leagueID;
        }
        match.id = fixture.id;
        match.competition_id = fixture.competition_id;
        match.date = fixture.date_unix;
        match.time = dateObject.toLocaleString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        });
        match.homeTeam = fixture.home_name;
        match.awayTeam = fixture.away_name;
        match.stadium = fixture.stadium_name;
        match.refereeID = fixture.refereeID;
        match.homeOdds =
          fixture.odds_ft_1 != null
            ? Number(fixture.odds_ft_1).toFixed(2)
            : "-";
        match.awayOdds =
          fixture.odds_ft_2 != null
            ? Number(fixture.odds_ft_2).toFixed(2)
            : "-";
        match.drawOdds =
          fixture.odds_ft_x != null
            ? Number(fixture.odds_ft_x).toFixed(2)
            : "-";
        match.odds_comparison = fixture.odds_comparison || null;
        if (fixture.odds_comparison) {
          applyBestFtOddsToMatch(match, fixture.odds_comparison);
        }
        match.homeDoubleChance = fixture.odds_doublechance_1x;
        match.awayDoubleChance = fixture.odds_doublechance_x2;
        match.bttsOdds = fixture.odds_btts_yes;
        match.homeId = fixture.homeID;
        match.awayId = fixture.awayID;
        match.form = [];
        match.btts = false;

        previousLeagueName = orderedLeagues[i].name;

        const leaguePositions =
          leaguePositionsByLeagueId[String(leagueID)] ?? [];

        let homeTeaminLeague;
        let awayTeaminLeague;
        let teamPositionHome;
        let teamPositionHomeTable;
        let teamPositionAwayTable;
        let homeTeamWinPercentageHome;
        let awayTeamWinPercentageAway;
        let homeTeamLossPercentageHome;
        let awayTeamLossPercentageAway;
        let homeTeamDrawPercentageHome;
        let awayTeamDrawPercentageAway;
        let teamPositionAway;
        let homePrefix;
        let homePrefixHomeTable;
        let awayPrefix;
        let awayPrefixAwayTable;
        let homeSeasonPPG;
        let awaySeasonPPG;

        try {
          homeTeaminLeague = leaguePositions.find(
            (team) => team.name === match.homeTeam
          );

          const homeTeaminHomeLeague = leaguePositions.find(
            (team) => team.homeFormName === match.homeTeam
          );

          if (!homeTeaminLeague || !homeTeaminHomeLeague) {
            throw new Error(
              `Missing league position data for ${match.homeTeam}`
            );
          }

          teamPositionHome = homeTeaminLeague.position;
          teamPositionHomeTable = homeTeaminHomeLeague.position;

          WDLinLeagueHome = Array.from(
            String(homeTeaminLeague.wdl || "").toUpperCase()
          );
          HomeAverageGoals =
            homeTeaminLeague.seasonGoals / homeTeaminLeague.played;
          HomeAverageConceded =
            homeTeaminLeague.seasonConceded / homeTeaminLeague.played;

          homeTeamWinPercentageHome =
            (homeTeaminHomeLeague.homeSeasonWinPercentage /
              homeTeaminHomeLeague.homeSeasonMatchesPlayed) *
            100;

          homeTeamLossPercentageHome =
            (homeTeaminHomeLeague.homeSeasonLossPercentage /
              homeTeaminHomeLeague.homeSeasonMatchesPlayed) *
            100;

          homeTeamDrawPercentageHome =
            (homeTeaminHomeLeague.homeSeasonDrawPercentage /
              homeTeaminHomeLeague.homeSeasonMatchesPlayed) *
            100;

          homePrefix = await getPrefix(teamPositionHome);
          homePrefixHomeTable = await getPrefix(teamPositionHomeTable);

          homeSeasonPPG = homeTeaminLeague.ppg.toFixed(2);
        } catch (error) {
          console.log(error);
          teamPositionHome = "N/A";
          homePrefix = "";
          homePrefixHomeTable = "";
          homeSeasonPPG = "N/A";
          homeTeaminLeague = {
            rawPosition: "N/A",
          };
          WDLinLeagueHome = [];
        }

        try {
          awayTeaminLeague = leaguePositions.find(
            (team) => team.name === match.awayTeam
          );

          const awayTeaminAwayLeague = leaguePositions.find(
            (team) => team.awayFormName === match.awayTeam
          );

          if (!awayTeaminLeague || !awayTeaminAwayLeague) {
            throw new Error(
              `Missing league position data for ${match.awayTeam}`
            );
          }

          teamPositionAway = awayTeaminLeague.position;
          teamPositionAwayTable = awayTeaminAwayLeague.position;

          WDLinLeagueAway = Array.from(
            String(awayTeaminLeague.wdl || "").toUpperCase()
          );
          AwayAverageGoals =
            awayTeaminLeague.seasonGoals / awayTeaminLeague.played;
          AwayAverageConceded =
            awayTeaminLeague.seasonConceded / awayTeaminLeague.played;

          awayTeamWinPercentageAway =
            (awayTeaminAwayLeague.awaySeasonWinPercentage /
              awayTeaminAwayLeague.awaySeasonMatchesPlayed) *
            100;

          awayTeamLossPercentageAway =
            (awayTeaminAwayLeague.awaySeasonLossPercentage /
              awayTeaminAwayLeague.awaySeasonMatchesPlayed) *
            100;

          awayTeamDrawPercentageAway =
            (awayTeaminAwayLeague.awaySeasonDrawPercentage /
              awayTeaminAwayLeague.awaySeasonMatchesPlayed) *
            100;

          awayPrefix = await getPrefix(teamPositionAway);
          awayPrefixAwayTable = await getPrefix(teamPositionAwayTable);

          awaySeasonPPG = awayTeaminLeague.ppg.toFixed(2);
        } catch (error) {
          console.log(error);
          teamPositionAway = "N/A";
          awayPrefix = "";
          awaySeasonPPG = "N/A";
          awayTeaminLeague = {
            rawPosition: "N/A",
          };
          WDLinLeagueAway = [];
        }

        if (!isFormStored) {
          form = await getForm(match);

          let homeFormString5 =
            form[0].data[0].stats.additional_info.formRun_overall.toUpperCase();
          let awayFormString5 =
            form[1].data[0].stats.additional_info.formRun_overall.toUpperCase();
          let homeFormString6 =
            form[0].data[1].stats.additional_info.formRun_overall.toUpperCase();
          let awayFormString6 =
            form[1].data[1].stats.additional_info.formRun_overall.toUpperCase();
          let homeFormString10 =
            form[0].data[2].stats.additional_info.formRun_overall.toUpperCase();
          let awayFormString10 =
            form[1].data[2].stats.additional_info.formRun_overall.toUpperCase();

          let homeFormRun =
            form[0].data[2].stats.additional_info.formRun_home.toUpperCase();
          let awayFormRun =
            form[1].data[2].stats.additional_info.formRun_away.toUpperCase();

          if (WDLinLeagueHome.length >= 10) {
            lastThreeFormHome = WDLinLeagueHome.slice(-3);
            lastFiveFormHome = WDLinLeagueHome.slice(-5);
            lastSixFormHome = WDLinLeagueHome.slice(-6);
            lastTenFormHome = WDLinLeagueHome.slice(-10);
            lastThreeFormAway = WDLinLeagueAway.slice(-3);
            lastFiveFormAway = WDLinLeagueAway.slice(-5);
            lastSixFormAway = WDLinLeagueAway.slice(-6);
            lastTenFormAway = WDLinLeagueAway.slice(-10);
            leagueOrAll = "League";
            homeAverageGoals = HomeAverageGoals;
            homeAverageConceded = HomeAverageConceded;
            awayAverageGoals = AwayAverageGoals;
            awayAverageConceded = AwayAverageConceded;
          } else if (WDLinLeagueHome.length >= 6) {
            lastThreeFormHome = WDLinLeagueHome.slice(-3);
            lastFiveFormHome = WDLinLeagueHome.slice(-5);
            lastSixFormHome = WDLinLeagueHome.slice(-6);
            lastTenFormHome = Array.from(homeFormString10);
            lastThreeFormAway = WDLinLeagueAway.slice(-3);
            lastFiveFormAway = WDLinLeagueAway.slice(-5);
            lastSixFormAway = WDLinLeagueAway.slice(-6);
            lastTenFormAway = Array.from(awayFormString10);
            leagueOrAll = "League";

            homeAverageGoals = HomeAverageGoals;
            homeAverageConceded = HomeAverageConceded;
            awayAverageGoals = AwayAverageGoals;
            awayAverageConceded = AwayAverageConceded;
          } else if (WDLinLeagueHome.length >= 5) {
            lastThreeFormHome = WDLinLeagueHome.slice(-3);
            lastFiveFormHome = WDLinLeagueHome.slice(-5);
            lastSixFormHome = Array.from(homeFormString6);
            lastTenFormHome = Array.from(homeFormString10);
            lastThreeFormAway = WDLinLeagueAway.slice(-3);
            lastFiveFormAway = WDLinLeagueAway.slice(-5);
            lastSixFormAway = Array.from(awayFormString6);
            lastTenFormAway = Array.from(awayFormString10);
            leagueOrAll = "League";

            homeAverageGoals = HomeAverageGoals;
            homeAverageConceded = HomeAverageConceded;
            awayAverageGoals = AwayAverageGoals;
            awayAverageConceded = AwayAverageConceded;
          } else {
            // < 5 league games: use table WDL only. FootyStats formRun_* pads with
            // previous-season results (e.g. National League North/South early weeks).
            const thin = buildThinLeagueFormSlices(
              WDLinLeagueHome,
              WDLinLeagueAway,
              {
                homeFormRunOverall: homeFormString10,
                awayFormRunOverall: awayFormString10,
                homeSeasonPlayed:
                  homeTeaminLeague?.played ||
                  form[0].data[2].stats.seasonMatchesPlayed_overall,
                awaySeasonPlayed:
                  awayTeaminLeague?.played ||
                  form[1].data[2].stats.seasonMatchesPlayed_overall,
              }
            );
            lastThreeFormHome = thin.lastThreeFormHome;
            lastFiveFormHome = thin.lastFiveFormHome;
            lastSixFormHome = thin.lastSixFormHome;
            lastTenFormHome = thin.lastTenFormHome;
            lastThreeFormAway = thin.lastThreeFormAway;
            lastFiveFormAway = thin.lastFiveFormAway;
            lastSixFormAway = thin.lastSixFormAway;
            lastTenFormAway = thin.lastTenFormAway;
            leagueOrAll = thin.leagueOrAll;

            if (thin.hasLeagueForm) {
              homeAverageGoals = HomeAverageGoals;
              homeAverageConceded = HomeAverageConceded;
              awayAverageGoals = AwayAverageGoals;
              awayAverageConceded = AwayAverageConceded;
            } else {
              homeAverageGoals = undefined;
              homeAverageConceded = undefined;
              awayAverageGoals = undefined;
              awayAverageConceded = undefined;
            }
          }

          formRunHome = limitFormRunToSeasonPlayed(
            homeFormRun,
            form[0].data[2].stats.seasonMatchesPlayed_home
          );
          formRunAway = limitFormRunToSeasonPlayed(
            awayFormRun,
            form[1].data[2].stats.seasonMatchesPlayed_away
          );

          if (
            teamPositionHome === 0 ||
            form[0].data[0].season_format !== "Domestic League"
          ) {
            teamPositionHome = "N/A";
            teamPositionHomeTable = "N/A";
            homePrefix = "";
            homePrefixHomeTable = "";
          }
          if (
            teamPositionAway === 0 ||
            form[0].data[0].season_format !== "Domestic League"
          ) {
            teamPositionAway = "N/A";
            teamPositionAwayTable = "N/A";
            awayPrefix = "";
            awayPrefixAwayTable = "";
          }
          const storeApiWindows = shouldStoreApiFormWindows(
            leagueID,
            fixture.matches_completed_minimum
          );
          allForm.push({
            id: match.id,
            teamIDHome: match.homeId,
            teamIDAway: match.awayId,
            leagueId: leagueID,
            home: {
              teamName: match.homeTeam,
              0: storeApiWindows
                ? buildApiFormShortWindow(form[0], 0, "home")
                : {},
              1: storeApiWindows
                ? buildApiFormChartWindow(form[0], 1)
                : {},
              2: {
                XGOverall: parseFloat(form[0].data[2].stats.xg_for_avg_overall),
                XG: parseFloat(form[0].data[2].stats.xg_for_avg_home),
                ScoredOverall: parseFloat(
                  form[0].data[2].stats.seasonScoredNum_overall
                ),
                ScoredAverage: parseFloat(
                  form[0].data[2].stats.seasonScoredAVG_home
                ),
                ScoredAverageOverall: parseFloat(
                  form[0].data[2].stats.seasonScoredAVG_overall
                ),
                ConcededAverageOverall: parseFloat(
                  form[0].data[2].stats.seasonConcededAVG_overall
                ),
                PlayedHome: parseFloat(
                  form[0].data[2].stats.seasonMatchesPlayed_home
                ),
                PlayedAway: parseFloat(
                  form[0].data[2].stats.seasonMatchesPlayed_away
                ),
                leaguePlayed: Number(homeTeaminLeague?.played) || undefined,
                seasonMatchesPlayedOverall: parseFloat(
                  form[0].data[2].stats.seasonMatchesPlayed_overall
                ),
                ConcededOverall: parseFloat(
                  form[0].data[2].stats.seasonConcededNum_overall
                ),
                ConcededAverage: parseFloat(
                  form[0].data[2].stats.seasonConcededAVG_home
                ),
                XGAgainstAvgOverall: parseFloat(
                  form[0].data[2].stats.xg_against_avg_overall
                ),
                XGAgainstAverage: parseFloat(
                  form[0].data[2].stats.xg_against_avg_home
                ),
                CleanSheetPercentage: parseFloat(
                  form[0].data[2].stats.seasonCSPercentage_overall
                ),
                AveragePossessionOverall: parseFloat(
                  form[0].data[2].stats.possessionAVG_overall
                ),
                AveragePossession: parseFloat(
                  form[0].data[2].stats.possessionAVG_home
                ),
                AverageShotsOnTargetOverall: parseFloat(
                  form[0].data[2].stats.shotsOnTargetAVG_overall
                ),
                AverageShotsOnTarget: parseFloat(
                  form[0].data[2].stats.shotsOnTargetAVG_home
                ),
                AverageShots: parseFloat(
                  form[0].data[2].stats.shotsAVG_overall
                ),
                AverageShotsHomeOrAway: parseFloat(
                  form[0].data[2].stats.shotsAVG_home
                ),
                AverageDangerousAttacksOverall: parseFloat(
                  form[0].data[2].stats.dangerous_attacks_avg_overall
                ),
                PPG: parseFloat(form[0].data[2].stats.seasonPPG_overall),
                AttacksHome: parseFloat(form[0].data[2].stats.attacks_avg_home),
                AttacksAway: parseFloat(form[0].data[2].stats.attacks_avg_away),
                AverageDangerousAttacks: parseFloat(
                  form[0].data[2].stats.dangerous_attacks_avg_home
                ),
                homeAttackAdvantage: parseFloat(
                  form[0].data[2].stats.homeAttackAdvantage
                ),
                homeDefenceAdvantage: parseFloat(
                  form[0].data[2].stats.homeDefenceAdvantage
                ),
                BTTSPercentage: parseInt(
                  form[0].data[2].stats.seasonBTTSPercentage_home
                ),
                lastThreeForm:
                  lastThreeFormHome !== undefined
                    ? lastThreeFormHome.reverse()
                    : "N/A",
                LastFiveForm:
                  lastFiveFormHome !== undefined
                    ? lastFiveFormHome.reverse()
                    : "N/A",
                LastSixForm:
                  lastSixFormHome !== undefined
                    ? lastSixFormHome.reverse()
                    : "N/A",
                LastTenForm:
                  lastTenFormHome !== undefined
                    ? lastTenFormHome.reverse()
                    : "N/A",
                LeagueOrAll: leagueOrAll,
                LeaguePosition: `${teamPositionHome}${homePrefix}`,
                homeRawPosition:
                  homeTeaminLeague.rawPosition !== undefined
                    ? homeTeaminLeague.rawPosition
                    : 0,
                homeTeamHomePositionRaw: teamPositionHomeTable,
                SeasonPPG: homeSeasonPPG,
                WinPercentage: homeTeamWinPercentageHome,
                LossPercentage: homeTeamLossPercentageHome,
                DrawPercentage: homeTeamDrawPercentageHome,
                formRun: formRunHome,
                goalDifference:
                  form[0].data[2].stats.seasonGoalDifference_overall,
                goalDifferenceHomeOrAway:
                  form[0].data[2].stats.seasonGoalDifference_home,
                BttsPercentage:
                  form[0].data[2].stats.seasonBTTSPercentage_overall,
                BttsPercentageHomeOrAway:
                  form[0].data[2].stats.seasonBTTSPercentage_home,
                CardsTotal: form[0].data[2].stats.cardsTotal_overall,
                CornersAverage: form[0].data[2].stats.cornersAVG_overall,
                ScoredBothHalvesPercentage:
                  form[0].data[2].stats.scoredBothHalvesPercentage_overall,
                LastMatch: await convertTimestamp(
                  form[0].data[0].last_updated_match_timestamp
                ),
                WDLRecord: WDLinLeagueHome,
                LeagueAverageGoals: homeAverageGoals,
                LeagueAverageConceded: homeAverageConceded,
              },
            },
            away: {
              teamName: match.awayTeam,
              0: storeApiWindows
                ? buildApiFormShortWindow(form[1], 0, "away")
                : {},
              1: storeApiWindows
                ? buildApiFormChartWindow(form[1], 1)
                : {},
              2: {
                XGOverall: parseFloat(form[1].data[2].stats.xg_for_avg_overall),
                XG: parseFloat(form[1].data[2].stats.xg_for_avg_away),
                ScoredOverall: parseFloat(
                  form[1].data[2].stats.seasonScoredNum_overall
                ),
                ScoredAverage: parseFloat(
                  form[1].data[2].stats.seasonScoredAVG_away
                ),
                ScoredAverageOverall: parseFloat(
                  form[1].data[2].stats.seasonScoredAVG_overall
                ),
                ConcededAverageOverall: parseFloat(
                  form[1].data[2].stats.seasonConcededAVG_overall
                ),
                PlayedHome: parseFloat(
                  form[1].data[2].stats.seasonMatchesPlayed_home
                ),
                PlayedAway: parseFloat(
                  form[1].data[2].stats.seasonMatchesPlayed_away
                ),
                leaguePlayed: Number(awayTeaminLeague?.played) || undefined,
                seasonMatchesPlayedOverall: parseFloat(
                  form[1].data[2].stats.seasonMatchesPlayed_overall
                ),
                ConcededOverall: parseFloat(
                  form[1].data[2].stats.seasonConcededNum_overall
                ),
                ConcededAverage: parseFloat(
                  form[1].data[2].stats.seasonConcededAVG_away
                ),
                XGAgainstAvgOverall: parseFloat(
                  form[1].data[2].stats.xg_against_avg_overall
                ),
                XGAgainstAverage: parseFloat(
                  form[1].data[2].stats.xg_against_avg_away
                ),
                CleanSheetPercentage: parseFloat(
                  form[1].data[2].stats.seasonCSPercentage_overall
                ),
                AveragePossessionOverall: parseFloat(
                  form[1].data[2].stats.possessionAVG_overall
                ),
                AveragePossession: parseFloat(
                  form[1].data[2].stats.possessionAVG_away
                ),
                AverageShotsOnTargetOverall: parseFloat(
                  form[1].data[2].stats.shotsOnTargetAVG_overall
                ),
                AverageShotsOnTarget: parseFloat(
                  form[1].data[2].stats.shotsOnTargetAVG_away
                ),
                AverageShots: parseFloat(
                  form[1].data[2].stats.shotsAVG_overall
                ),
                AverageShotsHomeOrAway: parseFloat(
                  form[1].data[2].stats.shotsAVG_away
                ),
                AverageDangerousAttacksOverall: parseFloat(
                  form[1].data[2].stats.dangerous_attacks_avg_overall
                ),
                PPG: parseFloat(form[1].data[2].stats.seasonPPG_overall),
                AttacksAverage: parseFloat(
                  form[1].data[2].stats.attacks_avg_away
                ),
                AverageDangerousAttacks: parseFloat(
                  form[1].data[2].stats.dangerous_attacks_avg_away
                ),
                BTTSPercentage: parseInt(
                  form[1].data[2].stats.seasonBTTSPercentage_away
                ),
                lastThreeForm:
                  lastThreeFormAway !== undefined
                    ? lastThreeFormAway.reverse()
                    : "N/A",
                LastFiveForm:
                  lastFiveFormAway !== undefined
                    ? lastFiveFormAway.reverse()
                    : "N/A",
                LastSixForm:
                  lastSixFormAway !== undefined
                    ? lastSixFormAway.reverse()
                    : "N/A",
                LastTenForm:
                  lastTenFormAway !== undefined
                    ? lastTenFormAway.reverse()
                    : "N/A",
                LeagueOrAll: leagueOrAll,
                LeaguePosition: `${teamPositionAway}${awayPrefix}`,
                awayRawPosition: awayTeaminLeague.rawPosition
                  ? awayTeaminLeague.rawPosition
                  : 0,
                awayTeamAwayPositionRaw: teamPositionAwayTable,
                SeasonPPG: awaySeasonPPG,
                WinPercentage: awayTeamWinPercentageAway,
                LossPercentage: awayTeamLossPercentageAway,
                DrawPercentage: awayTeamDrawPercentageAway,
                formRun: formRunAway,
                goalDifference:
                  form[1].data[2].stats.seasonGoalDifference_overall,
                goalDifferenceHomeOrAway:
                  form[1].data[2].stats.seasonGoalDifference_away,
                BttsPercentage:
                  form[1].data[2].stats.seasonBTTSPercentage_overall,
                BttsPercentageHomeOrAway:
                  form[1].data[2].stats.seasonBTTSPercentage_away,
                CardsTotal: form[1].data[2].stats.cardsTotal_overall,
                CornersAverage: form[1].data[2].stats.cornersAVG_overall,
                ScoredBothHalvesPercentage:
                  form[1].data[2].stats.scoredBothHalvesPercentage_overall,
                LastMatch: await convertTimestamp(
                  form[1].data[0].last_updated_match_timestamp
                ),
                WDLRecord: WDLinLeagueAway,
                LeagueAverageGoals: awayAverageGoals,
                LeagueAverageConceded: awayAverageConceded,
              },
            },
          });
          if (API_FORM_ONLY_LEAGUE_IDS.includes(leagueID)) {
            const formEntry = allForm[allForm.length - 1];
            applyCompetitionGoalDifference(
              formEntry.home[2],
              match.homeTeam,
              match,
              "home",
              allLeagueResultsArrayOfObjects
            );
            applyCompetitionGoalDifference(
              formEntry.away[2],
              match.awayTeam,
              match,
              "away",
              allLeagueResultsArrayOfObjects
            );
          }
        }

        match.matches_completed_minimum = fixture.matches_completed_minimum;
        match.predictionsUnavailable = fixture.matches_completed_minimum < 3;
        match.homeBadge = fixture.home_image;
        match.awayBadge = fixture.away_image;

        match.homePpg = fixture.home_ppg.toFixed(2);
        match.awayPpg = fixture.away_ppg.toFixed(2);

        match.lastFiveFormHome = lastFiveFormHome;
        match.lastFiveFormAway = lastFiveFormAway;

        match.homeRawPosition = homeTeaminLeague.rawPosition;
        match.awayRawPosition = awayTeaminLeague.rawPosition;

        match.homeTeamHomePosition = `${teamPositionHomeTable}${homePrefixHomeTable}`;
        match.awayTeamAwayPosition = `${teamPositionAwayTable}${awayPrefixAwayTable}`;

        match.homeTeamHomePositionRaw = teamPositionHomeTable;
        match.awayTeamAwayPositionRaw = teamPositionAwayTable;

        match.homeTeamWinPercentage = homeTeamWinPercentageHome;
        match.awayTeamWinPercentage = awayTeamWinPercentageAway;

        match.homeTeamLossPercentage = homeTeamLossPercentageHome;
        match.awayTeamLossPercentage = awayTeamLossPercentageAway;

        match.homeTeamDrawPercentage = homeTeamDrawPercentageHome;
        match.awayTeamDrawPercentage = awayTeamDrawPercentageAway;
        match.status = fixture.status;
        match.over25Odds = fixture.odds_ft_over25;
        match.btts_potential = fixture.btts_potential;
        match.game = match.homeTeam + " v " + match.awayTeam;
        match.homeGoals = fixture.homeGoalCount;
        match.awayGoals = fixture.awayGoalCount;

        match.expectedGoalsHomeToDate = fixture.team_a_xg_prematch;
        match.expectedGoalsAwayToDate = fixture.team_b_xg_prematch;
        match.game_week = fixture.game_week;
        match.noHomeAway =
          fixture.no_home_away === 1 ||
          fixture.no_home_away === "1" ||
          fixture.no_home_away === true;

        const formEntry = allForm.find(
          (game) =>
            game.id === match.id ||
            (game.home?.teamName === match.homeTeam &&
              game.away?.teamName === match.awayTeam)
        );

        if (formEntry?.home?.[2]) {
          formEntry.home[2].LeaguePosition = `${teamPositionHome}${homePrefix}`;
          formEntry.home[2].homeRawPosition =
            homeTeaminLeague.rawPosition !== undefined
              ? homeTeaminLeague.rawPosition
              : 0;
          formEntry.home[2].homeTeamHomePositionRaw = teamPositionHomeTable;
        }
        if (formEntry?.away?.[2]) {
          formEntry.away[2].LeaguePosition = `${teamPositionAway}${awayPrefix}`;
          formEntry.away[2].awayRawPosition = awayTeaminLeague.rawPosition
            ? awayTeaminLeague.rawPosition
            : 0;
          formEntry.away[2].awayTeamAwayPositionRaw = teamPositionAwayTable;
        }

        if (formEntry?.home?.[2] && formEntry?.away?.[2]) {
          applyCompetitionVenueForm(
            formEntry.home[2],
            match.homeTeam,
            match,
            allLeagueResultsArrayOfObjects
          );
          applyCompetitionVenueForm(
            formEntry.away[2],
            match.awayTeam,
            match,
            allLeagueResultsArrayOfObjects
          );
          sanitizeThinSeasonFormSide(formEntry.home[2]);
          sanitizeThinSeasonFormSide(formEntry.away[2]);
        }

        if (formEntry?.oddsTimeline) {
          match.oddsTimeline = formEntry.oddsTimeline;
        }

        const strength = lookupFixtureStrength(strengthLookup, {
          leagueId: match.leagueID,
          homeName: match.homeTeam,
          awayName: match.awayTeam,
        });
        match.homeStrength = strength.home;
        match.awayStrength = strength.away;

        // if (match.status !== "canceled" || match.status !== "suspended") {
        matches.push(match);
        await createFixture(match, false);
        // }
      }

      if (matches.length > builtBeforeLeague) {
        publish(false);
        await yieldToMain();
      }

      // if (matches.length > 0) {
      //   render(
      //     <Fragment>
      //       <Button
      //         text={"Get Predictions & Stats"}
      //         // Pass the day, but we need to ensure this onClick can reach App.js state
      //         onClickEvent={() => triggerGlobalPredictions(day)}
      //         className={"GeneratePredictionsButton"}
      //         id={"GeneratePredictionsButton"}
      //       />
      //       <div className="Version">Prediction engine v1.9.0 (06/01/26)</div>
      //       <h4>Tipping league for Jan 2026 open now</h4>
      //       <div className="MissingPredictionsNotice">The leader at the end of the month will recieve a 3-month subscription to Soccer Stats Hub. The winner will be based the highest remaining balance at the end of the month with each user starting on 50 units. Each tip will equate to 1 unit with the profit/loss being added to your running balance.</div>
      //       <Collapsable
      //         buttonText={"Filters"}
      //         className={"Filters2"}
      //         element={
      //           <div className="FilterContainer">
      //             <h6>
      //               Use the below filters to remove predictions that don't meet
      //               the set criteria. These will be greyed out and not included
      //               in multi-builders and ROI stats
      //             </h6>
      //             <h6>Goals for/against differential filter</h6>
      //             <div>
      //               I'm looking for tips where the goal differential between
      //               teams is at least...
      //             </div>
      //             <SlideDiff
      //               value="0"
      //               text="all games"
      //               useCase="gd"
      //               lower="0"
      //               upper="30"
      //             ></SlideDiff>
      //             <h6>Goals for/against home or away differential filter</h6>
      //             <div>
      //               I'm looking for tips where the goal differential (home or
      //               away only) between teams is at least...
      //             </div>
      //             <SlideDiff
      //               value="0"
      //               text="all games"
      //               useCase="gdHorA"
      //               lower="0"
      //               upper="30"
      //             ></SlideDiff>
      //             <Fragment>
      //               <h6>XG for/against differential filter</h6>
      //               <div>
      //                 I'm looking for tips where the XG differential between
      //                 teams is at least...
      //               </div>
      //               <SlideDiff
      //                 value="0"
      //                 text="all games"
      //                 useCase="xg"
      //                 lower="0"
      //                 upper="30"
      //               ></SlideDiff>
      //             </Fragment>
      //             <Fragment>
      //               <h6>Last 6 points differential filter</h6>
      //               <div>
      //                 I'm looking for tips where the points differential between
      //                 teams is at least...
      //               </div>
      //               <SlideDiff
      //                 value="0"
      //                 text="all games"
      //                 useCase="last10"
      //                 lower="0"
      //                 upper="18"
      //               ></SlideDiff>
      //             </Fragment>
      //             <Fragment>
      //               <h6>Choose your risk profile</h6>
      //               <div>
      //                 I'm looking for tips where the odds are between...
      //               </div>
      //               <Slide value="1" text="all games"></Slide>
      //             </Fragment>
      //           </div>
      //         }
      //       />
      //     </Fragment>,
      //     "GeneratePredictions"
      //   );
      // }

      // }
    }

    // const getPredictionsButton = document.getElementById('GeneratePredictionsButton');
    // if (getPredictionsButton) {
    //   // Example: Add a class that quickly changes the background/border color
    //   getPredictionsButton.classList.add('flash-attention');

    //   // Remove the class after a short delay (e.g., 1 second)
    //   setTimeout(() => {
    //     getPredictionsButton.classList.remove('flash-attention');
    //     getPredictionsButton.focus(); // Optional: Focus the input after scrolling
    //   }, 2000);

    // }

    // render(
    //   <div>
    //     <div className="LoadingText"></div>
    //   </div>,
    //   "Loading"
    // );

    async function updateResults(shouldPersist) {
      if (!shouldPersist) {
        return;
      }
      if (allLeagueResultsArrayOfObjects.length === 0) {
        console.warn("No league results to persist - skipping S3 upload");
        return;
      }
      console.log("Persisting league results to S3");
      const payload = {
        leagueIds: allLeagueResultsArrayOfObjects.map((entry) => entry.id),
        data: allLeagueResultsArrayOfObjects,
      };
      const putRes = await persistLeagueResults(
        process.env.NEXT_PUBLIC_EXPRESS_SERVER,
        payload
      );
      if (!putRes.ok) {
        console.error("Failed to persist league results:", putRes.status);
      }
    }

    publish(true);
    await scheduledEventsTask;

    if (!isStoredLocally) {
      await fetch(`${process.env.NEXT_PUBLIC_EXPRESS_SERVER}allForm/${date}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ allForm }),
      });
    }

    const isSelectedDateToday =
      selectedStart.getTime() === todayStart.getTime();

    if (isSelectedDateToday) {
      try {
        const averagesResponse = await fetch(apiGetUrl("league-averages"));
        if (averagesResponse.ok) {
          const leagueAverages = await averagesResponse.json();
          if (Array.isArray(leagueAverages) && leagueAverages.length > 0) {
            await persistLeagueAveragesForDate(date, leagueAverages);
          }
        }
      } catch (error) {
        console.error("Failed to snapshot league averages:", error);
      }
    }
    if (resultsWereRebuilt) {
      await updateResults(true);
    }
    await saveLeaguesIfNeeded();

    // Only rebuild comparison profiles when league results were freshly
    // rebuilt — not on every homepage reload with a warm results cache.
    if (resultsWereRebuilt && allLeagueResultsArrayOfObjects.length > 0) {
      try {
        // Dynamic import avoids a static cycle with getStats → getFixtures
        const { persistLeagueComparisons } = await import(
          "./buildLeagueTeamComparison"
        );
        await persistLeagueComparisons({
          allLeagueResults: allLeagueResultsArrayOfObjects,
          // Use FootyStats date (2026-8-7), not compact leaguesDate (872026).
          dateStr: footyStatsFormattedDate,
          expressBaseUrl: process.env.NEXT_PUBLIC_EXPRESS_SERVER,
        });
      } catch (error) {
        console.error("Failed to persist league comparisons:", error);
      }
    }

    // const allFixtures = await RenderAllFixtures(matches, false)

    // render(
    //   <RenderAllFixtures matches={matches} result={false} bool={false} />,
    //   "FixtureContainer"
    // );
    return [...matches];
  })().finally(() => {
    fixturesLoadPromise = null;
  });

  return fixturesLoadPromise;
}
