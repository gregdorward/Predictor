/**
 * Is VAR ruining football?
 *
 * Reads completed fixtures from scripts/output/backtest-cache (no API calls)
 * and compares VAR and non-VAR competitions on goals, shots, penalties,
 * cards, goal timing and late changes of result.
 *
 * Output: scripts/output/var-analysis/summary.json, leagues.csv, report.txt
 *
 * UEFA club competitions are split by round:
 *   qualifying (Q1-Q3) = no VAR
 *   play-off = excluded (VAR status differs by competition)
 *   league phase = VAR
 * UEFA Nations League and the World Cup are excluded.
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE_DIR = resolve(ROOT, "scripts/output/backtest-cache");
const OUT_DIR = resolve(ROOT, "scripts/output/var-analysis");

const BANDS = ["0-15", "16-30", "31-45", "45+", "46-60", "61-75", "76-90", "90+"];

/**
 * Domestic competitions. `bucket` is the VAR status used in every comparison.
 * `tier` is only used to build the like-for-like groups.
 */
const DOMESTIC = {
  17146: { slug: "premier-league", name: "Premier League", bucket: "var", tier: "top", country: "England" },
  17184: { slug: "championship", name: "Championship", bucket: "novar", tier: "second", country: "England" },
  17180: { slug: "league-one", name: "League One", bucket: "novar", tier: "lower", country: "England" },
  17185: { slug: "league-two", name: "League Two", bucket: "novar", tier: "lower", country: "England" },
  17279: { slug: "national-league", name: "National League", bucket: "novar", tier: "lower", country: "England" },
  17263: { slug: "national-league-north", name: "National League North", bucket: "novar", tier: "lower", country: "England" },
  17403: { slug: "national-league-south", name: "National League South", bucket: "novar", tier: "lower", country: "England" },
  17210: { slug: "bundesliga", name: "Bundesliga", bucket: "var", tier: "top", country: "Germany" },
  17212: { slug: "bundesliga-2", name: "Bundesliga 2", bucket: "var", tier: "second", country: "Germany" },
  17267: { slug: "3-liga", name: "3. Liga", bucket: "novar", tier: "lower", country: "Germany" },
  17199: { slug: "la-liga", name: "La Liga", bucket: "var", tier: "top", country: "Spain" },
  17269: { slug: "segunda-division", name: "Segunda Division", bucket: "var", tier: "second", country: "Spain" },
  17084: { slug: "serie-a", name: "Serie A", bucket: "var", tier: "top", country: "Italy" },
  17404: { slug: "serie-b", name: "Serie B", bucket: "var", tier: "second", country: "Italy" },
  17102: { slug: "ligue-1", name: "Ligue 1", bucket: "var", tier: "top", country: "France" },
  17117: { slug: "ligue-2", name: "Ligue 2", bucket: "novar", tier: "second", country: "France" },
  17217: { slug: "primeira-liga", name: "Primeira Liga", bucket: "var", tier: "top", country: "Portugal" },
  17097: { slug: "eredivisie", name: "Eredivisie", bucket: "var", tier: "top", country: "Netherlands" },
  17110: { slug: "eerste-divisie", name: "Eerste Divisie", bucket: "novar", tier: "second", country: "Netherlands" },
  17171: { slug: "belgian-pro-league", name: "Belgian Pro League", bucket: "var", tier: "top", country: "Belgium" },
  17091: { slug: "danish-superliga", name: "Danish Superliga", bucket: "var", tier: "top", country: "Denmark" },
  16558: { slug: "eliteserien", name: "Eliteserien", bucket: "var", tier: "top", country: "Norway" },
  16576: { slug: "allsvenskan", name: "Allsvenskan", bucket: "novar", tier: "top", country: "Sweden" },
  17181: { slug: "austrian-bundesliga", name: "Austrian Bundesliga", bucket: "var", tier: "top", country: "Austria" },
  17129: { slug: "swiss-super-league", name: "Swiss Super League", bucket: "var", tier: "top", country: "Switzerland" },
  17356: { slug: "greek-super-league", name: "Greek Super League", bucket: "var", tier: "top", country: "Greece" },
  17265: { slug: "turkish-super-lig", name: "Turkish Super Lig", bucket: "var", tier: "top", country: "Turkey" },
  17112: { slug: "ekstraklasa", name: "Ekstraklasa", bucket: "var", tier: "top", country: "Poland" },
  17087: { slug: "croatian-first-league", name: "Croatian First League", bucket: "var", tier: "top", country: "Croatia" },
  17157: { slug: "czech-first-league", name: "Czech First League", bucket: "var", tier: "top", country: "Czechia" },
  17148: { slug: "scottish-premiership", name: "Scottish Premiership", bucket: "var", tier: "top", country: "Scotland" },
  17144: { slug: "scottish-championship", name: "Scottish Championship", bucket: "novar", tier: "second", country: "Scotland" },
  17147: { slug: "scottish-league-one", name: "Scottish League One", bucket: "novar", tier: "lower", country: "Scotland" },
  17140: { slug: "scottish-league-two", name: "Scottish League Two", bucket: "novar", tier: "lower", country: "Scotland" },
  16504: { slug: "mls", name: "MLS", bucket: "var", tier: "top", country: "USA" },
  17099: { slug: "liga-mx", name: "Liga MX", bucket: "var", tier: "top", country: "Mexico" },
  16544: { slug: "brazil-serie-a", name: "Brazil Serie A", bucket: "var", tier: "top", country: "Brazil" },
  16571: { slug: "argentina-primera-division", name: "Argentina Primera Division", bucket: "var", tier: "top", country: "Argentina" },
  16614: { slug: "colombian-primera-division", name: "Colombian Primera Division", bucket: "var", tier: "top", country: "Colombia" },
  17115: { slug: "j-league", name: "J League", bucket: "var", tier: "top", country: "Japan" },
  16627: { slug: "k-league", name: "K League", bucket: "var", tier: "top", country: "South Korea" },
  17426: { slug: "saudi-pro-league", name: "Saudi Pro League", bucket: "var", tier: "top", country: "Saudi Arabia" },
  17326: { slug: "a-league", name: "A-League", bucket: "var", tier: "top", country: "Australia" },
  16537: { slug: "irish-premier-division", name: "Irish Premier Division", bucket: "novar", tier: "top", country: "Ireland" },
  16556: { slug: "copa-libertadores", name: "Copa Libertadores", bucket: "var", tier: "continental", country: "South America" },
};

const UEFA = {
  17128: { slug: "champions-league", name: "Champions League" },
  17127: { slug: "europa-league", name: "Europa League" },
  17130: { slug: "europa-conference-league", name: "Europa Conference League" },
};

/** Round ids observed in the cache, labelled from dates and the teams involved. */
const UEFA_ROUNDS = {
  17128: {
    124424: "qualifying",
    124428: "qualifying",
    125187: "qualifying",
    125385: "playoff",
    125877: "league",
  },
  17127: {
    124423: "qualifying",
    124429: "qualifying",
    125188: "qualifying",
    125387: "playoff",
    125899: "league",
  },
  17130: {
    124426: "qualifying",
    124427: "qualifying",
    125186: "qualifying",
    125386: "playoff",
    125900: "league",
  },
};

const EXCLUDED_COMPETITIONS = {
  16808: { slug: "uefa-nations-league", name: "UEFA Nations League", reason: "VAR is used in League A only, and the feed does not identify the league." },
  16494: { slug: "world-cup-2026", name: "World Cup 2026", reason: "Knockout tournament with extra time, not a league season." },
};

const EUROPEAN_TOP_SLUGS = new Set([
  "premier-league",
  "bundesliga",
  "la-liga",
  "serie-a",
  "ligue-1",
  "primeira-liga",
  "eredivisie",
  "belgian-pro-league",
  "danish-superliga",
  "eliteserien",
  "austrian-bundesliga",
  "swiss-super-league",
  "greek-super-league",
  "turkish-super-lig",
  "ekstraklasa",
  "croatian-first-league",
  "czech-first-league",
  "scottish-premiership",
]);

const SECOND_VAR_SLUGS = new Set(["bundesliga-2", "segunda-division", "serie-b"]);
const SECOND_NOVAR_SLUGS = new Set([
  "championship",
  "ligue-2",
  "eerste-divisie",
  "scottish-championship",
]);

const PAIRS = [
  ["premier-league", "championship", "England, top flight against second tier"],
  ["bundesliga-2", "3-liga", "Germany, second tier against third tier"],
  ["eredivisie", "eerste-divisie", "Netherlands, top flight against second tier"],
  ["scottish-premiership", "scottish-championship", "Scotland, top flight against second tier"],
  ["ligue-1", "ligue-2", "France, top flight against second tier"],
  ["eliteserien", "allsvenskan", "Norway against Sweden, both top flights"],
  ["danish-superliga", "allsvenskan", "Denmark against Sweden, both top flights"],
];

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** A negative team stat in this feed means "not recorded", not a real count. */
function pairSum(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) return null;
  return x + y;
}

function nonNeg(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

/**
 * Regulation bands, plus first-half and second-half stoppage.
 * Plain minutes of 91 or more, and 105+ / 120+ notations, are extra time.
 */
function parseTiming(raw) {
  const text = String(raw).trim();
  const plus = /^(\d+)\+(\d+)$/.exec(text);
  if (plus) {
    const base = Number(plus[1]);
    const added = Number(plus[2]);
    if (base === 45) {
      return { minute: 45, added, band: "45+", sort: 45 + added / 100, et: false };
    }
    if (base === 90) {
      return { minute: 90, added, band: "90+", sort: 90 + added / 100, et: false };
    }
    return { minute: base, added, band: "et", sort: base + added / 100, et: true };
  }
  const minute = Number(text);
  if (!Number.isFinite(minute)) return null;
  if (minute >= 91) {
    return { minute, added: 0, band: "et", sort: minute, et: true };
  }
  let band = "76-90";
  if (minute <= 15) band = "0-15";
  else if (minute <= 30) band = "16-30";
  else if (minute <= 45) band = "31-45";
  else if (minute <= 60) band = "46-60";
  else if (minute <= 75) band = "61-75";
  return { minute, added: 0, band, sort: minute, et: false };
}

function pointsFor(home, away) {
  if (home > away) return [3, 0];
  if (home < away) return [0, 3];
  return [1, 1];
}

function resultCode(home, away) {
  if (home > away) return "H";
  if (home < away) return "A";
  return "D";
}

function classifyFixture(fixture) {
  const id = fixture.competition_id;
  if (EXCLUDED_COMPETITIONS[id]) {
    const meta = EXCLUDED_COMPETITIONS[id];
    return { ...meta, id, bucket: "excluded", tier: "excluded", segment: "excluded", country: null };
  }
  if (DOMESTIC[id]) {
    return {
      ...DOMESTIC[id],
      id,
      segment: DOMESTIC[id].tier === "continental" ? "continental" : "domestic",
    };
  }
  if (UEFA[id]) {
    const stage = UEFA_ROUNDS[id]?.[fixture.roundID];
    if (stage === "league") {
      return {
        ...UEFA[id],
        id,
        bucket: "var",
        tier: "continental",
        segment: "uefa-league",
        country: "Europe",
        stage,
      };
    }
    if (stage === "qualifying") {
      return {
        ...UEFA[id],
        id,
        bucket: "novar",
        tier: "continental",
        segment: "uefa-qualifying",
        country: "Europe",
        stage,
      };
    }
    if (stage === "playoff") {
      return {
        ...UEFA[id],
        id,
        bucket: "excluded",
        tier: "continental",
        segment: "uefa-playoff",
        country: "Europe",
        stage,
        reason: "Play-off round. VAR is not applied the same way in every UEFA club competition.",
      };
    }
    return {
      ...UEFA[id],
      id,
      bucket: "excluded",
      tier: "continental",
      segment: "uefa-unknown",
      country: "Europe",
      stage: `unknown-round-${fixture.roundID}`,
      reason: "Round was not in the qualifying / play-off / league-phase map.",
    };
  }
  return {
    id,
    slug: `unknown-${id}`,
    name: `Unknown ${id}`,
    bucket: "excluded",
    tier: "excluded",
    segment: "unknown",
    country: null,
    reason: "Competition is not in the catalog map.",
  };
}

function buildMatch(fixture, date, meta) {
  const homeTimings = asArray(fixture.homeGoals_timings).map(parseTiming).filter(Boolean);
  const awayTimings = asArray(fixture.awayGoals_timings).map(parseTiming).filter(Boolean);
  const events = [
    ...homeTimings.map((goal) => ({ ...goal, side: "H" })),
    ...awayTimings.map((goal) => ({ ...goal, side: "A" })),
  ].sort((a, b) => a.sort - b.sort || (a.side === "H" ? -1 : 1));

  const regEvents = events.filter((goal) => !goal.et);
  let home = 0;
  let away = 0;
  let homeAt85 = 0;
  let awayAt85 = 0;
  let passed85 = false;
  let lateResultGoals = 0;
  let lateEqualisers = 0;
  let lateWinners = 0;
  let lateGoals = 0;
  let stoppageResultGoals = 0;
  const bands = Object.fromEntries(BANDS.map((band) => [band, 0]));
  let added90Sum = 0;
  let added90N = 0;
  let added90ge6 = 0;
  let added45Sum = 0;
  let added45N = 0;

  for (const goal of regEvents) {
    if (!passed85 && goal.sort > 85) {
      homeAt85 = home;
      awayAt85 = away;
      passed85 = true;
    }
    const before = resultCode(home, away);
    if (goal.side === "H") home += 1;
    else away += 1;
    const after = resultCode(home, away);
    bands[goal.band] += 1;
    if (goal.band === "90+") {
      added90Sum += goal.added;
      added90N += 1;
      if (goal.added >= 6) added90ge6 += 1;
      if (before !== after) stoppageResultGoals += 1;
    }
    if (goal.band === "45+") {
      added45Sum += goal.added;
      added45N += 1;
    }
    if (goal.sort > 85) {
      lateGoals += 1;
      if (before !== after) {
        lateResultGoals += 1;
        if (after === "D") lateEqualisers += 1;
        else lateWinners += 1;
      }
    }
  }
  if (!passed85) {
    homeAt85 = home;
    awayAt85 = away;
  }

  const [pH85, pA85] = pointsFor(homeAt85, awayAt85);
  const [pH, pA] = pointsFor(home, away);
  const pointsSwung = Math.abs(pH - pH85) + Math.abs(pA - pA85);
  const htFromTiming = regEvents.filter((goal) => goal.sort <= 45.99).length;
  const htFromFeed = num(fixture.ht_goals_team_a) + num(fixture.ht_goals_team_b);

  return {
    id: fixture.id,
    date,
    slug: meta.slug,
    name: meta.name,
    bucket: meta.bucket,
    tier: meta.tier,
    segment: meta.segment,
    country: meta.country,
    stage: meta.stage || null,
    goals: num(fixture.homeGoalCount) + num(fixture.awayGoalCount),
    regGoals: regEvents.length,
    etGoals: events.length - regEvents.length,
    shots: pairSum(fixture.team_a_shots, fixture.team_b_shots),
    sot: pairSum(fixture.team_a_shotsOnTarget, fixture.team_b_shotsOnTarget),
    xg: nonNeg(fixture.total_xg),
    pens: pairSum(fixture.team_a_penalty_goals, fixture.team_b_penalty_goals),
    yellow: pairSum(fixture.team_a_yellow_cards, fixture.team_b_yellow_cards),
    red: pairSum(fixture.team_a_red_cards, fixture.team_b_red_cards),
    fouls: pairSum(fixture.team_a_fouls, fixture.team_b_fouls),
    offsides: pairSum(fixture.team_a_offsides, fixture.team_b_offsides),
    homeWin: home > away ? 1 : 0,
    draw: home === away ? 1 : 0,
    awayWin: home < away ? 1 : 0,
    bands,
    added90Sum,
    added90N,
    added90ge6,
    added45Sum,
    added45N,
    has90: bands["90+"] > 0 ? 1 : 0,
    stoppageResultGoals,
    stoppageGoalsWhenLevelAt85: homeAt85 === awayAt85 ? bands["90+"] : 0,
    has90ge6: added90ge6 > 0 ? 1 : 0,
    lateGoals,
    lateResultGoals,
    lateEqualisers,
    lateWinners,
    pointsSwung,
    resultChanged: pointsSwung > 0 ? 1 : 0,
    htMismatch: htFromTiming !== htFromFeed ? 1 : 0,
    timingMismatch:
      homeTimings.length !== num(fixture.homeGoalCount) ||
      awayTimings.length !== num(fixture.awayGoalCount)
        ? 1
        : 0,
  };
}

function mean(sum, n) {
  return n ? sum / n : null;
}

function poissonRate(total, n) {
  if (!n) return null;
  const rate = total / n;
  const se = Math.sqrt(rate / n);
  return {
    total,
    n,
    rate,
    se,
    low: Math.max(0, rate - 1.96 * se),
    high: rate + 1.96 * se,
  };
}

function proportion(x, n) {
  if (!n) return null;
  const p = x / n;
  const se = Math.sqrt((p * (1 - p)) / n);
  return {
    x,
    n,
    p,
    se,
    low: Math.max(0, p - 1.96 * se),
    high: Math.min(1, p + 1.96 * se),
  };
}

function empiricalMean(sum, sumSq, n) {
  if (!n) return null;
  const rate = sum / n;
  if (n < 2) {
    return { total: sum, n, rate, se: null, low: null, high: null };
  }
  const variance = Math.max(0, (sumSq - (sum * sum) / n) / (n - 1));
  const se = Math.sqrt(variance / n);
  return {
    total: sum,
    n,
    rate,
    se,
    low: rate - 1.96 * se,
    high: rate + 1.96 * se,
  };
}

function statPoint(stat) {
  if (!stat) return null;
  if (stat.p != null) return stat.p;
  if (stat.rate != null) return stat.rate;
  return null;
}

function diffOf(a, b) {
  const valueA = statPoint(a);
  const valueB = statPoint(b);
  if (valueA == null || valueB == null || a.se == null || b.se == null) return null;
  const diff = valueA - valueB;
  const se = Math.sqrt(a.se ** 2 + b.se ** 2);
  const low = diff - 1.96 * se;
  const high = diff + 1.96 * se;
  return {
    diff,
    se,
    low,
    high,
    excludesZero: low > 0 || high < 0,
    direction: diff > 0 ? "var-higher" : diff < 0 ? "var-lower" : "tie",
  };
}

function collect(matches, pick) {
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (const match of matches) {
    const value = pick(match);
    if (value == null || !Number.isFinite(value)) continue;
    sum += value;
    sumSq += value * value;
    n += 1;
  }
  return { sum, sumSq, n };
}

function summarise(matches) {
  const n = matches.length;
  const goals = collect(matches, (m) => m.regGoals);
  const shots = collect(matches, (m) => m.shots);
  const sot = collect(matches, (m) => m.sot);
  const xg = collect(matches, (m) => m.xg);
  const pens = collect(matches, (m) => m.pens);
  const yellow = collect(matches, (m) => m.yellow);
  const red = collect(matches, (m) => m.red);
  const fouls = collect(matches, (m) => m.fouls);
  const offsides = collect(matches, (m) => m.offsides);
  const goals90 = collect(matches, (m) => m.bands["90+"]);
  const points = collect(matches, (m) => m.pointsSwung);
  const openPlay = collect(matches, (m) => (m.pens == null ? null : m.regGoals - m.pens));
  const sotGoals = collect(matches, (m) => (m.sot == null ? null : m.regGoals));
  const penGoals = collect(matches, (m) => (m.pens == null ? null : m.regGoals));
  const bandTotals = {};
  let added90Sum = 0;
  let added90N = 0;
  let added90ge6 = 0;
  let added45Sum = 0;
  let added45N = 0;
  let regGoalsN = 0;
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let has90 = 0;
  let has90ge6 = 0;
  let stoppageResultGoals = 0;
  let stoppageGoalsWhenLevelAt85 = 0;
  let lateGoals = 0;
  let lateResultGoals = 0;
  let lateEqualisers = 0;
  let lateWinners = 0;
  let resultChanged = 0;
  let etGoals = 0;
  let fullGoals = 0;

  for (const band of BANDS) bandTotals[band] = 0;
  for (const match of matches) {
    regGoalsN += match.regGoals;
    fullGoals += match.goals;
    etGoals += match.etGoals;
    homeWins += match.homeWin;
    draws += match.draw;
    awayWins += match.awayWin;
    has90 += match.has90;
    has90ge6 += match.has90ge6;
    stoppageResultGoals += match.stoppageResultGoals;
    stoppageGoalsWhenLevelAt85 += match.stoppageGoalsWhenLevelAt85;
    lateGoals += match.lateGoals;
    lateResultGoals += match.lateResultGoals;
    lateEqualisers += match.lateEqualisers;
    lateWinners += match.lateWinners;
    resultChanged += match.resultChanged;
    added90Sum += match.added90Sum;
    added90N += match.added90N;
    added90ge6 += match.added90ge6;
    added45Sum += match.added45Sum;
    added45N += match.added45N;
    for (const band of BANDS) bandTotals[band] += match.bands[band];
  }

  const xgGoals = collect(matches, (m) => (m.xg == null ? null : m.regGoals));

  return {
    matches: n,
    goalsPerGame: poissonRate(goals.sum, goals.n),
    goalsPerGameEmpirical: empiricalMean(goals.sum, goals.sumSq, goals.n),
    shotsPerGame: poissonRate(shots.sum, shots.n),
    sotPerGame: poissonRate(sot.sum, sot.n),
    xgPerGame: empiricalMean(xg.sum, xg.sumSq, xg.n),
    goalsMinusXg: xg.n ? (xgGoals.sum - xg.sum) / xg.n : null,
    conversion: proportion(sotGoals.sum, sot.sum),
    penaltiesPerGame: poissonRate(pens.sum, pens.n),
    penaltiesPerGameEmpirical: empiricalMean(pens.sum, pens.sumSq, pens.n),
    penaltyShare: proportion(pens.sum, penGoals.sum),
    openPlayGoalsPerGame: poissonRate(openPlay.sum, openPlay.n),
    yellowPerGame: poissonRate(yellow.sum, yellow.n),
    yellowPerGameEmpirical: empiricalMean(yellow.sum, yellow.sumSq, yellow.n),
    redPerGame: poissonRate(red.sum, red.n),
    redPerGameEmpirical: empiricalMean(red.sum, red.sumSq, red.n),
    matchesWithRed: proportion(matches.filter((m) => m.red != null && m.red > 0).length, red.n),
    foulsPerGame: poissonRate(fouls.sum, fouls.n),
    foulsPerGameEmpirical: empiricalMean(fouls.sum, fouls.sumSq, fouls.n),
    offsidesPerGame: poissonRate(offsides.sum, offsides.n),
    homeWin: proportion(homeWins, n),
    draw: proportion(draws, n),
    awayWin: proportion(awayWins, n),
    bandsPerGame: Object.fromEntries(
      BANDS.map((band) => [band, poissonRate(bandTotals[band], n)])
    ),
    bandShare: Object.fromEntries(
      BANDS.map((band) => [band, proportion(bandTotals[band], regGoalsN)])
    ),
    stoppageGoalsPerGame: poissonRate(goals90.sum, goals90.n),
    stoppageGoalShare: proportion(goals90.sum, regGoalsN),
    matchesWithStoppageGoal: proportion(has90, n),
    matchesWithGoalAt90Plus6: proportion(has90ge6, n),
    meanStoppageMinuteOfGoal: added90N ? added90Sum / added90N : null,
    stoppageGoalsAt6PlusShare: proportion(added90ge6, added90N),
    stoppageGoalsThatChangedResult: proportion(stoppageResultGoals, added90N),
    stoppageGoalsInLevelMatches: proportion(stoppageGoalsWhenLevelAt85, added90N),
    meanFirstHalfStoppageMinuteOfGoal: added45N ? added45Sum / added45N : null,
    lateGoalsPerGame: poissonRate(lateGoals, n),
    lateResultGoalsPerGame: poissonRate(lateResultGoals, n),
    matchesResultChangedAfter85: proportion(resultChanged, n),
    lateEqualisersPerGame: poissonRate(lateEqualisers, n),
    lateWinnersPerGame: poissonRate(lateWinners, n),
    pointsSwungPerGame: empiricalMean(points.sum, points.sumSq, n),
    etGoals,
    fullGoals,
  };
}

const COMPARE_KEYS = [
  ["goalsPerGame", "Goals per game (regulation)"],
  ["openPlayGoalsPerGame", "Open-play goals per game"],
  ["shotsPerGame", "Shots per game"],
  ["sotPerGame", "Shots on target per game"],
  ["xgPerGame", "xG per game"],
  ["penaltiesPerGame", "Penalty goals per game"],
  ["penaltyShare", "Penalty share of goals"],
  ["yellowPerGame", "Yellow cards per game"],
  ["redPerGame", "Red cards per game"],
  ["matchesWithRed", "Matches with a red card"],
  ["foulsPerGame", "Fouls per game"],
  ["offsidesPerGame", "Offsides per game"],
  ["homeWin", "Home wins"],
  ["draw", "Draws"],
  ["awayWin", "Away wins"],
  ["stoppageGoalsPerGame", "90+ goals per game"],
  ["stoppageGoalShare", "Share of goals in 90+"],
  ["matchesWithStoppageGoal", "Matches with a 90+ goal"],
  ["matchesWithGoalAt90Plus6", "Matches with a goal at 90+6 or later"],
  ["stoppageGoalsAt6PlusShare", "90+ goals scored at +6 or later"],
  ["lateGoalsPerGame", "Goals after 85 per game"],
  ["matchesResultChangedAfter85", "Matches whose result changed after 85"],
  ["pointsSwungPerGame", "Points swung after 85 per game"],
  ["lateEqualisersPerGame", "Late equalisers per game"],
  ["lateWinnersPerGame", "Late winners per game"],
];

function valueOf(stats, key) {
  return stats[key];
}

function compareSides(varMatches, novarMatches) {
  const varStats = summarise(varMatches);
  const novarStats = summarise(novarMatches);
  const diffs = {};
  for (const [key] of COMPARE_KEYS) {
    diffs[key] = diffOf(valueOf(varStats, key), valueOf(novarStats, key));
  }
  for (const band of BANDS) {
    diffs[`band_${band}`] = diffOf(varStats.bandsPerGame[band], novarStats.bandsPerGame[band]);
    diffs[`share_${band}`] = diffOf(varStats.bandShare[band], novarStats.bandShare[band]);
  }
  diffs.conversion = diffOf(varStats.conversion, novarStats.conversion);
  diffs.goalsMinusXg = {
    diff:
      varStats.goalsMinusXg == null || novarStats.goalsMinusXg == null
        ? null
        : varStats.goalsMinusXg - novarStats.goalsMinusXg,
  };
  diffs.meanStoppageMinuteOfGoal = {
    diff:
      varStats.meanStoppageMinuteOfGoal == null || novarStats.meanStoppageMinuteOfGoal == null
        ? null
        : varStats.meanStoppageMinuteOfGoal - novarStats.meanStoppageMinuteOfGoal,
  };
  return { var: varStats, novar: novarStats, diff: diffs };
}

function loadMatches() {
  const files = readdirSync(CACHE_DIR).filter((name) => /^matches-\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort();
  const seen = new Set();
  const matches = [];
  let duplicates = 0;
  let incomplete = 0;
  const unknownRounds = [];

  for (const file of files) {
    const date = file.slice("matches-".length, "matches-".length + 10);
    const payload = JSON.parse(readFileSync(resolve(CACHE_DIR, file), "utf8"));
    const list = Array.isArray(payload?.data) ? payload.data : payload;
    for (const fixture of list) {
      if (fixture.status !== "complete") {
        incomplete += 1;
        continue;
      }
      if (seen.has(fixture.id)) {
        duplicates += 1;
        continue;
      }
      seen.add(fixture.id);
      const meta = classifyFixture(fixture);
      if (meta.segment === "uefa-unknown") unknownRounds.push(meta);
      matches.push(buildMatch(fixture, date, meta));
    }
  }

  return { files, matches, duplicates, incomplete, unknownRounds };
}

function leagueRows(matches) {
  const bySlug = new Map();
  for (const match of matches) {
    const key = `${match.slug}|${match.segment}`;
    if (!bySlug.has(key)) bySlug.set(key, []);
    bySlug.get(key).push(match);
  }
  const rows = [];
  for (const group of bySlug.values()) {
    const stats = summarise(group);
    const sample = group[0];
    const dates = group.map((m) => m.date).sort();
    rows.push({
      slug: sample.slug,
      name: sample.name,
      bucket: sample.bucket,
      tier: sample.tier,
      segment: sample.segment,
      country: sample.country,
      from: dates[0],
      to: dates[dates.length - 1],
      matches: stats.matches,
      goalsPerGame: stats.goalsPerGame?.rate ?? null,
      shotsPerGame: stats.shotsPerGame?.rate ?? null,
      sotPerGame: stats.sotPerGame?.rate ?? null,
      xgPerGame: stats.xgPerGame?.rate ?? null,
      goalsMinusXg: stats.goalsMinusXg,
      conversion: stats.conversion?.p ?? null,
      penaltiesPerGame: stats.penaltiesPerGame?.rate ?? null,
      penaltyShare: stats.penaltyShare?.p ?? null,
      yellowPerGame: stats.yellowPerGame?.rate ?? null,
      redPerGame: stats.redPerGame?.rate ?? null,
      matchesWithRed: stats.matchesWithRed?.p ?? null,
      foulsPerGame: stats.foulsPerGame?.rate ?? null,
      offsidesPerGame: stats.offsidesPerGame?.rate ?? null,
      homeWin: stats.homeWin?.p ?? null,
      draw: stats.draw?.p ?? null,
      awayWin: stats.awayWin?.p ?? null,
      stoppageGoalsPerGame: stats.stoppageGoalsPerGame?.rate ?? null,
      stoppageGoalShare: stats.stoppageGoalShare?.p ?? null,
      matchesWithStoppageGoal: stats.matchesWithStoppageGoal?.p ?? null,
      matchesWithGoalAt90Plus6: stats.matchesWithGoalAt90Plus6?.p ?? null,
      meanStoppageMinuteOfGoal: stats.meanStoppageMinuteOfGoal,
      stoppageGoalsAt6PlusShare: stats.stoppageGoalsAt6PlusShare?.p ?? null,
      meanFirstHalfStoppageMinuteOfGoal: stats.meanFirstHalfStoppageMinuteOfGoal,
      lateGoalsPerGame: stats.lateGoalsPerGame?.rate ?? null,
      matchesResultChangedAfter85: stats.matchesResultChangedAfter85?.p ?? null,
      pointsSwungPerGame: stats.pointsSwungPerGame?.rate ?? null,
      bands: Object.fromEntries(
        BANDS.map((band) => [band, stats.bandsPerGame[band]?.rate ?? null])
      ),
      bandShare: Object.fromEntries(
        BANDS.map((band) => [band, stats.bandShare[band]?.p ?? null])
      ),
      cardsReliable:
        group.filter((m) => m.yellow != null).length / group.length >= 0.8 &&
        (stats.yellowPerGame?.rate ?? 0) >= 1,
      pensReliable: group.filter((m) => m.pens != null).length / group.length >= 0.8,
      foulsReliable:
        group.filter((m) => m.fouls != null).length / group.length >= 0.8 &&
        (stats.foulsPerGame?.rate ?? 0) >= 5,
      offsidesReliable: group.filter((m) => m.offsides != null).length / group.length >= 0.8,
      shotsReliable:
        group.filter((m) => m.shots != null).length / group.length >= 0.8 &&
        (stats.shotsPerGame?.rate ?? 0) >= 5,
      xgReliable:
        group.filter((m) => m.xg != null).length / group.length >= 0.8 &&
        (stats.xgPerGame?.rate ?? 0) >= 0.5,
    });
  }
  return rows.sort((a, b) => a.bucket.localeCompare(b.bucket) || b.matches - a.matches);
}

function blockKeys(rows, flag) {
  return new Set(
    rows
      .filter((row) => (row.bucket === "var" || row.bucket === "novar") && !row[flag])
      .map((row) => `${row.slug}|${row.segment}`)
  );
}

function maskUnreliable(matches, blocks) {
  return matches.map((match) => {
    const key = `${match.slug}|${match.segment}`;
    const blocked =
      blocks.cards.has(key) ||
      blocks.pens.has(key) ||
      blocks.fouls.has(key) ||
      blocks.offsides.has(key) ||
      blocks.shots.has(key) ||
      blocks.xg.has(key);
    if (!blocked) return match;
    const next = { ...match };
    if (blocks.cards.has(key)) {
      next.yellow = null;
      next.red = null;
    }
    if (blocks.pens.has(key)) next.pens = null;
    if (blocks.fouls.has(key)) next.fouls = null;
    if (blocks.offsides.has(key)) next.offsides = null;
    if (blocks.shots.has(key)) {
      next.shots = null;
      next.sot = null;
    }
    if (blocks.xg.has(key)) next.xg = null;
    return next;
  });
}

function fmtRate(stat) {
  if (!stat || stat.rate == null) return "n/a";
  return stat.rate.toFixed(2);
}

function fmtPct(stat) {
  if (!stat || stat.p == null) return "n/a";
  return `${(stat.p * 100).toFixed(1)}%`;
}

function fmtDiff(diff, asPct) {
  if (!diff || diff.diff == null) return "n/a";
  const scale = asPct ? 100 : 1;
  const digits = asPct ? 1 : 2;
  const unit = asPct ? " pp" : "";
  const sign = diff.diff > 0 ? "+" : "";
  const low = diff.low == null ? "?" : (diff.low * scale).toFixed(digits);
  const high = diff.high == null ? "?" : (diff.high * scale).toFixed(digits);
  const call = diff.excludesZero ? diff.direction : "noise";
  return `${sign}${(diff.diff * scale).toFixed(digits)}${unit} [${low}, ${high}] ${call}`;
}

const PCT_KEYS = new Set([
  "penaltyShare",
  "matchesWithRed",
  "homeWin",
  "draw",
  "awayWin",
  "stoppageGoalShare",
  "matchesWithStoppageGoal",
  "matchesWithGoalAt90Plus6",
  "stoppageGoalsAt6PlusShare",
  "matchesResultChangedAfter85",
  "conversion",
]);

function renderComparison(title, comparison) {
  const lines = [];
  lines.push(`\n## ${title}`);
  lines.push(`VAR matches: ${comparison.var.matches}    No VAR matches: ${comparison.novar.matches}`);
  lines.push(
    `Mean 90+ goal minute (added time): VAR ${comparison.var.meanStoppageMinuteOfGoal?.toFixed(2) ?? "n/a"} vs no VAR ${comparison.novar.meanStoppageMinuteOfGoal?.toFixed(2) ?? "n/a"} (diff ${comparison.diff.meanStoppageMinuteOfGoal.diff?.toFixed(2) ?? "n/a"})`
  );
  lines.push(
    `Mean 45+ goal minute: VAR ${comparison.var.meanFirstHalfStoppageMinuteOfGoal?.toFixed(2) ?? "n/a"} vs no VAR ${comparison.novar.meanFirstHalfStoppageMinuteOfGoal?.toFixed(2) ?? "n/a"}`
  );
  lines.push(
    `90+ goals that changed the result: ${fmtPct(comparison.var.stoppageGoalsThatChangedResult)} vs ${fmtPct(comparison.novar.stoppageGoalsThatChangedResult)} | ${fmtDiff(diffOf(comparison.var.stoppageGoalsThatChangedResult, comparison.novar.stoppageGoalsThatChangedResult), true)}`
  );
  lines.push(
    `90+ goals in matches level at 85: ${fmtPct(comparison.var.stoppageGoalsInLevelMatches)} vs ${fmtPct(comparison.novar.stoppageGoalsInLevelMatches)} | ${fmtDiff(diffOf(comparison.var.stoppageGoalsInLevelMatches, comparison.novar.stoppageGoalsInLevelMatches), true)}`
  );
  lines.push(
    `Goals minus xG per game: VAR ${comparison.var.goalsMinusXg?.toFixed(2) ?? "n/a"} vs no VAR ${comparison.novar.goalsMinusXg?.toFixed(2) ?? "n/a"}`
  );
  lines.push("metric | VAR | no VAR | VAR minus no VAR [95% CI]");
  const empiricalKey = {
    goalsPerGame: "goalsPerGameEmpirical",
    penaltiesPerGame: "penaltiesPerGameEmpirical",
    yellowPerGame: "yellowPerGameEmpirical",
    redPerGame: "redPerGameEmpirical",
    foulsPerGame: "foulsPerGameEmpirical",
    xgPerGame: "xgPerGame",
  };
  for (const [key, label] of COMPARE_KEYS) {
    const left = PCT_KEYS.has(key) ? fmtPct(comparison.var[key]) : fmtRate(comparison.var[key]);
    const right = PCT_KEYS.has(key) ? fmtPct(comparison.novar[key]) : fmtRate(comparison.novar[key]);
    let extra = "";
    const alt = empiricalKey[key];
    if (alt && alt !== key) {
      const empirical = diffOf(comparison.var[alt], comparison.novar[alt]);
      const poissonCall = comparison.diff[key]?.excludesZero ? comparison.diff[key].direction : "noise";
      const empiricalCall = empirical?.excludesZero ? empirical.direction : "noise";
      if (empirical && poissonCall !== empiricalCall) {
        extra = ` | empirical ${fmtDiff(empirical, false)}`;
      }
    }
    lines.push(`${label} | ${left} | ${right} | ${fmtDiff(comparison.diff[key], PCT_KEYS.has(key))}${extra}`);
  }
  lines.push("band goals per game | VAR | no VAR | diff");
  for (const band of BANDS) {
    lines.push(
      `${band} | ${fmtRate(comparison.var.bandsPerGame[band])} | ${fmtRate(comparison.novar.bandsPerGame[band])} | ${fmtDiff(comparison.diff[`band_${band}`], false)}`
    );
  }
  lines.push("share of goals | VAR | no VAR | diff");
  for (const band of BANDS) {
    lines.push(
      `${band} | ${fmtPct(comparison.var.bandShare[band])} | ${fmtPct(comparison.novar.bandShare[band])} | ${fmtDiff(comparison.diff[`share_${band}`], true)}`
    );
  }
  return lines.join("\n");
}

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(rows) {
  const headers = [
    "slug",
    "name",
    "bucket",
    "tier",
    "segment",
    "country",
    "from",
    "to",
    "matches",
    "goalsPerGame",
    "shotsPerGame",
    "sotPerGame",
    "xgPerGame",
    "goalsMinusXg",
    "conversion",
    "penaltiesPerGame",
    "penaltyShare",
    "yellowPerGame",
    "redPerGame",
    "matchesWithRed",
    "foulsPerGame",
    "offsidesPerGame",
    "homeWin",
    "draw",
    "awayWin",
    "stoppageGoalsPerGame",
    "stoppageGoalShare",
    "matchesWithStoppageGoal",
    "matchesWithGoalAt90Plus6",
    "meanStoppageMinuteOfGoal",
    "stoppageGoalsAt6PlusShare",
    "meanFirstHalfStoppageMinuteOfGoal",
    "lateGoalsPerGame",
    "matchesResultChangedAfter85",
    "pointsSwungPerGame",
    "cardsReliable",
    "pensReliable",
    "foulsReliable",
    "offsidesReliable",
    "shotsReliable",
    "xgReliable",
  ];
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvEscape(row[header])).join(","));
  }
  return lines.join("\n") + "\n";
}

function main() {
  const loaded = loadMatches();
  const rows = leagueRows(loaded.matches);
  const blocks = {
    cards: blockKeys(rows, "cardsReliable"),
    pens: blockKeys(rows, "pensReliable"),
    fouls: blockKeys(rows, "foulsReliable"),
    offsides: blockKeys(rows, "offsidesReliable"),
    shots: blockKeys(rows, "shotsReliable"),
    xg: blockKeys(rows, "xgReliable"),
  };
  const usable = maskUnreliable(
    loaded.matches.filter((match) => match.bucket === "var" || match.bucket === "novar"),
    blocks
  );

  function side(list, bucket, extra) {
    return list.filter((match) => match.bucket === bucket && (!extra || extra(match)));
  }

  const groups = {
    pooled: compareSides(side(usable, "var"), side(usable, "novar")),
    pooledDomestic: compareSides(
      side(usable, "var", (m) => m.segment === "domestic"),
      side(usable, "novar", (m) => m.segment === "domestic")
    ),
    topFlight: compareSides(
      side(usable, "var", (m) => m.tier === "top"),
      side(usable, "novar", (m) => m.tier === "top")
    ),
    europeanTop: compareSides(
      side(usable, "var", (m) => EUROPEAN_TOP_SLUGS.has(m.slug)),
      side(usable, "novar", (m) => m.slug === "allsvenskan" || m.slug === "irish-premier-division")
    ),
    nordic: compareSides(
      side(usable, "var", (m) => m.slug === "eliteserien" || m.slug === "danish-superliga"),
      side(usable, "novar", (m) => m.slug === "allsvenskan")
    ),
    secondTier: compareSides(
      side(usable, "var", (m) => SECOND_VAR_SLUGS.has(m.slug)),
      side(usable, "novar", (m) => SECOND_NOVAR_SLUGS.has(m.slug))
    ),
  };

  const bySlug = new Map();
  for (const match of usable) {
    if (match.segment !== "domestic") continue;
    if (!bySlug.has(match.slug)) bySlug.set(match.slug, []);
    bySlug.get(match.slug).push(match);
  }

  const pairs = PAIRS.map(([varSlug, novarSlug, label]) => ({
    label,
    varSlug,
    novarSlug,
    comparison: compareSides(bySlug.get(varSlug) || [], bySlug.get(novarSlug) || []),
  }));

  const dates = loaded.matches.map((m) => m.date).sort();
  const timingMismatches = loaded.matches.reduce((sum, m) => sum + m.timingMismatch, 0);
  const htMismatches = loaded.matches.reduce((sum, m) => sum + m.htMismatch, 0);

  const summary = {
    source: "scripts/output/backtest-cache",
    from: dates[0],
    to: dates[dates.length - 1],
    files: loaded.files.length,
    completedMatches: loaded.matches.length,
    duplicatesDropped: loaded.duplicates,
    incompleteSkipped: loaded.incomplete,
    timingMismatches,
    halfTimeMismatches: htMismatches,
    unknownRounds: loaded.unknownRounds,
    note: "Negative team stats are treated as not recorded. A league is dropped from a metric when more than 20% of its matches are missing that stat, or when cards or fouls are too low to be a real count. Penalty goals equal penalties won in this feed, so missed penalties are not reported. Intervals on count rates are Poisson. An empirical match-level interval is also stored, and the report flags it when the two disagree. Percentages use a two-proportion Wald interval. A diff is noise when the 95% interval contains zero. Goal totals and timing use regulation time only: extra-time goals are excluded.",
    reliabilityExcluded: {
      cards: [...blocks.cards],
      pens: [...blocks.pens],
      fouls: [...blocks.fouls],
      offsides: [...blocks.offsides],
      shots: [...blocks.shots],
      xg: [...blocks.xg],
    },
    leagues: rows,
    groups,
    pairs,
  };

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(resolve(OUT_DIR, "summary.json"), JSON.stringify(summary, null, 2));
  writeFileSync(resolve(OUT_DIR, "leagues.csv"), toCsv(rows));

  const report = [];
  report.push(`VAR impact report`);
  report.push(`Matches ${summary.from} to ${summary.to}. Files ${summary.files}. Completed ${summary.completedMatches}. Duplicates ${summary.duplicatesDropped}.`);
  report.push(`Timing mismatches ${timingMismatches}. Half-time mismatches ${htMismatches}.`);
  report.push(`Card leagues dropped: ${[...blocks.cards].join(", ") || "none"}`);
  report.push(`Penalty leagues dropped: ${[...blocks.pens].join(", ") || "none"}`);
  report.push(`Foul leagues dropped: ${[...blocks.fouls].join(", ") || "none"}`);
  report.push(`Offside leagues dropped: ${[...blocks.offsides].join(", ") || "none"}`);
  report.push(`Shot leagues dropped: ${[...blocks.shots].join(", ") || "none"}`);
  report.push(`xG leagues dropped: ${[...blocks.xg].join(", ") || "none"}`);
  report.push(`\n# Leagues`);
  for (const row of rows) {
    const pens = row.pensReliable && row.penaltiesPerGame != null ? row.penaltiesPerGame.toFixed(3) : "n/a";
    const yellow = row.cardsReliable && row.yellowPerGame != null ? row.yellowPerGame.toFixed(2) : "n/a";
    const red = row.cardsReliable && row.redPerGame != null ? row.redPerGame.toFixed(3) : "n/a";
    report.push(
      `${row.bucket}\t${row.segment}\t${row.matches}\t${row.goalsPerGame?.toFixed(2)}\tpens ${pens}\tY ${yellow}\tR ${red}\t90+ ${row.matchesWithStoppageGoal == null ? "" : (row.matchesWithStoppageGoal * 100).toFixed(1)}%\tlate ${row.matchesResultChangedAfter85 == null ? "" : (row.matchesResultChangedAfter85 * 100).toFixed(1)}%\tH ${row.homeWin == null ? "" : (row.homeWin * 100).toFixed(0)}%\t${row.name}`
    );
  }
  report.push(renderComparison("Pooled, all included matches", groups.pooled));
  report.push(renderComparison("Pooled, domestic leagues only", groups.pooledDomestic));
  report.push(renderComparison("Top flights", groups.topFlight));
  report.push(renderComparison("European top flights vs Allsvenskan and Ireland", groups.europeanTop));
  report.push(renderComparison("Nordic: Eliteserien + Denmark vs Allsvenskan", groups.nordic));
  report.push(renderComparison("Second tier: Bundesliga 2, Segunda, Serie B vs Championship, Ligue 2, Eerste Divisie, Scottish Championship", groups.secondTier));
  for (const pair of pairs) {
    report.push(renderComparison(`${pair.varSlug} vs ${pair.novarSlug} (${pair.label})`, pair.comparison));
  }

  const text = report.join("\n");
  writeFileSync(resolve(OUT_DIR, "report.txt"), text);
  console.log(text);
}

main();
