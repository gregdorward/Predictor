/**
 * Pure rules for the new-manager bounce analysis.
 * Coach ID changes come from match records. A stint under 14 days that is
 * replaced by another coach is treated as a caretaker, and the following
 * appointment is the change that counts. A to B and back to A is dropped.
 */

const CARETAKER_MAX_DAYS = 14;
const PPG_WINDOW = 5;
const MIN_GAMES_EACH_SIDE = 3;
const DAY = 86400;

const BIG_FIVE = new Set([
  "premier-league",
  "bundesliga",
  "la-liga",
  "serie-a",
  "ligue-1",
]);

/** Domestic leagues only. Copa Libertadores is left out (continental). */
const DOMESTIC = {
  17146: { slug: "premier-league", name: "Premier League", tier: "top" },
  17184: { slug: "championship", name: "Championship", tier: "second" },
  17180: { slug: "league-one", name: "League One", tier: "lower" },
  17185: { slug: "league-two", name: "League Two", tier: "lower" },
  17279: { slug: "national-league", name: "National League", tier: "lower" },
  17263: { slug: "national-league-north", name: "National League North", tier: "lower" },
  17403: { slug: "national-league-south", name: "National League South", tier: "lower" },
  17210: { slug: "bundesliga", name: "Bundesliga", tier: "top" },
  17212: { slug: "bundesliga-2", name: "Bundesliga 2", tier: "second" },
  17267: { slug: "3-liga", name: "3. Liga", tier: "lower" },
  17199: { slug: "la-liga", name: "La Liga", tier: "top" },
  17269: { slug: "segunda-division", name: "Segunda Division", tier: "second" },
  17084: { slug: "serie-a", name: "Serie A", tier: "top" },
  17404: { slug: "serie-b", name: "Serie B", tier: "second" },
  17102: { slug: "ligue-1", name: "Ligue 1", tier: "top" },
  17117: { slug: "ligue-2", name: "Ligue 2", tier: "second" },
  17217: { slug: "primeira-liga", name: "Primeira Liga", tier: "top" },
  17097: { slug: "eredivisie", name: "Eredivisie", tier: "top" },
  17110: { slug: "eerste-divisie", name: "Eerste Divisie", tier: "second" },
  17171: { slug: "belgian-pro-league", name: "Belgian Pro League", tier: "top" },
  17091: { slug: "danish-superliga", name: "Danish Superliga", tier: "top" },
  16558: { slug: "eliteserien", name: "Eliteserien", tier: "top" },
  16576: { slug: "allsvenskan", name: "Allsvenskan", tier: "top" },
  17181: { slug: "austrian-bundesliga", name: "Austrian Bundesliga", tier: "top" },
  17129: { slug: "swiss-super-league", name: "Swiss Super League", tier: "top" },
  17356: { slug: "greek-super-league", name: "Greek Super League", tier: "top" },
  17265: { slug: "turkish-super-lig", name: "Turkish Super Lig", tier: "top" },
  17112: { slug: "ekstraklasa", name: "Ekstraklasa", tier: "top" },
  17087: { slug: "croatian-first-league", name: "Croatian First League", tier: "top" },
  17157: { slug: "czech-first-league", name: "Czech First League", tier: "top" },
  17148: { slug: "scottish-premiership", name: "Scottish Premiership", tier: "top" },
  17144: { slug: "scottish-championship", name: "Scottish Championship", tier: "second" },
  17147: { slug: "scottish-league-one", name: "Scottish League One", tier: "lower" },
  17140: { slug: "scottish-league-two", name: "Scottish League Two", tier: "lower" },
  16504: { slug: "mls", name: "MLS", tier: "top" },
  17099: { slug: "liga-mx", name: "Liga MX", tier: "top" },
  16544: { slug: "brazil-serie-a", name: "Brazil Serie A", tier: "top" },
  16571: { slug: "argentina-primera-division", name: "Argentina Primera Division", tier: "top" },
  16614: { slug: "colombian-primera-division", name: "Colombian Primera Division", tier: "top" },
  17115: { slug: "j-league", name: "J League", tier: "top" },
  16627: { slug: "k-league", name: "K League", tier: "top" },
  17426: { slug: "saudi-pro-league", name: "Saudi Pro League", tier: "top" },
  17326: { slug: "a-league", name: "A-League", tier: "top" },
  16537: { slug: "irish-premier-division", name: "Irish Premier Division", tier: "top" },
};

function cloneStint(stint) {
  return {
    ...stint,
    matches: stint.matches.slice(),
  };
}

function buildStints(matches) {
  const stints = [];
  for (const match of matches) {
    const last = stints[stints.length - 1];
    if (last && last.coachId === match.coachId) {
      last.endUnix = match.date;
      last.matchCount += 1;
      last.lastMatchId = match.matchId;
      last.matches.push(match);
    } else {
      stints.push({
        coachId: match.coachId,
        startUnix: match.date,
        endUnix: match.date,
        matchCount: 1,
        firstMatchId: match.matchId,
        lastMatchId: match.matchId,
        matches: [match],
      });
    }
  }
  return stints;
}

function mergeAdjacent(stints) {
  const merged = [];
  for (const stint of stints) {
    const last = merged[merged.length - 1];
    if (last && last.coachId === stint.coachId) {
      last.endUnix = stint.endUnix;
      last.matchCount += stint.matchCount;
      last.lastMatchId = stint.lastMatchId;
      last.matches = last.matches.concat(stint.matches);
    } else {
      merged.push(cloneStint(stint));
    }
  }
  return merged;
}

/** Drop a middle stint when the coach ID returns to the previous one. */
function removeFlipFlops(stints) {
  let current = stints.map(cloneStint);
  const flagged = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i + 2 < current.length; i += 1) {
      const a = current[i];
      const b = current[i + 1];
      const back = current[i + 2];
      if (a.coachId === back.coachId && a.coachId !== b.coachId) {
        flagged.push({
          reason: "flip_flop_ABA",
          coachA: a.coachId,
          coachB: b.coachId,
          middleMatches: b.matchCount,
          middleStartUnix: b.startUnix,
          middleEndUnix: b.endUnix,
          tenureDays: round2((back.startUnix - b.startUnix) / DAY),
        });
        current.splice(i + 1, 1);
        current = mergeAdjacent(current);
        changed = true;
        break;
      }
    }
  }
  return { stints: current, flagged };
}

/**
 * A non-final stint shorter than CARETAKER_MAX_DAYS is a caretaker.
 * The effective change is from the coach before the caretaker to the next one.
 * Chains are collapsed until none remain.
 */
function collapseCaretakers(stints, maxDays = CARETAKER_MAX_DAYS) {
  let current = stints.map(cloneStint);
  const flagged = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 1; i < current.length - 1; i += 1) {
      const caretaker = current[i];
      const outgoing = current[i - 1];
      const incoming = current[i + 1];
      const tenureDays = (incoming.startUnix - caretaker.startUnix) / DAY;
      if (tenureDays < maxDays) {
        flagged.push({
          reason: "caretaker_collapsed",
          caretakerCoachId: caretaker.coachId,
          outgoingCoachId: outgoing.coachId,
          incomingCoachId: incoming.coachId,
          tenureDays: round2(tenureDays),
          caretakerMatches: caretaker.matchCount,
          caretakerStartUnix: caretaker.startUnix,
          boundaryOutgoingId: outgoing.coachId,
          boundaryIncomingId: incoming.coachId,
          boundaryStart: incoming.startUnix,
        });
        for (const earlier of flagged) {
          if (
            earlier.boundaryIncomingId === caretaker.coachId &&
            earlier.boundaryStart === caretaker.startUnix
          ) {
            earlier.boundaryOutgoingId = outgoing.coachId;
            earlier.boundaryIncomingId = incoming.coachId;
            earlier.boundaryStart = incoming.startUnix;
          }
        }
        current.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return { stints: current, flagged };
}

function rawChangesFromStints(stints) {
  const changes = [];
  for (let i = 1; i < stints.length; i += 1) {
    changes.push({
      outgoingCoachId: stints[i - 1].coachId,
      incomingCoachId: stints[i].coachId,
      changeUnix: stints[i].startUnix,
      firstMatchIdUnderNewCoach: stints[i].firstMatchId,
    });
  }
  return changes;
}

function sortRows(rows) {
  return rows.slice().sort((a, b) => a.date - b.date || a.matchId - b.matchId);
}

/**
 * @param {object[]} rows team appearances with a coach id
 * @param {object} meta team, competition, season
 */
function normalizeTrack(rows, meta = {}) {
  const sorted = sortRows(rows);
  const rawStints = buildStints(sorted);
  const rawChanges = rawChangesFromStints(rawStints);
  const flipped = removeFlipFlops(rawStints);
  const collapsed = collapseCaretakers(flipped.stints);
  const flat = collapsed.stints.flatMap((stint) => stint.matches);
  const events = [];

  for (let i = 1; i < collapsed.stints.length; i += 1) {
    const outgoing = collapsed.stints[i - 1];
    const incoming = collapsed.stints[i];
    const index = flat.findIndex((match) => match.matchId === incoming.firstMatchId);
    const caretakers = collapsed.flagged.filter(
      (flag) =>
        flag.boundaryIncomingId === incoming.coachId &&
        flag.boundaryStart === incoming.startUnix &&
        flag.boundaryOutgoingId === outgoing.coachId
    );
    events.push({
      ...meta,
      outgoingCoachId: outgoing.coachId,
      incomingCoachId: incoming.coachId,
      changeUnix: incoming.startUnix,
      firstMatchIdUnderNewCoach: incoming.firstMatchId,
      caretakerCollapsed: caretakers.length > 0,
      caretakerCoachId: caretakers.map((flag) => flag.caretakerCoachId).join("|") || "",
      caretakerTenureDays: caretakers.map((flag) => flag.tenureDays).join("|") || "",
      caretakerMatches: caretakers.reduce((sum, flag) => sum + flag.caretakerMatches, 0),
      gamesBeforeTrack: index,
      gamesAfterTrack: flat.length - index,
      index,
    });
  }

  return {
    rawChanges,
    flipFlops: flipped.flagged,
    caretakers: collapsed.flagged,
    events,
    flat,
  };
}

function mean(values) {
  const nums = values.filter((value) => value !== null && Number.isFinite(value));
  if (!nums.length) return null;
  return nums.reduce((sum, value) => sum + value, 0) / nums.length;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function round3(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return Math.round(value * 1000) / 1000;
}

function windowSlice(flat, index, beforeN, afterN) {
  const before = flat.slice(Math.max(0, index - beforeN), index);
  const after = flat.slice(index, index + afterN);
  return { before, after };
}

function sideStats(matches) {
  const xg = matches.map((match) => match.xg).filter((value) => value !== null && value >= 0);
  return {
    games: matches.length,
    ppg: round3(mean(matches.map((match) => match.points))),
    goalsFor: round3(mean(matches.map((match) => match.goalsFor))),
    goalsAgainst: round3(mean(matches.map((match) => match.goalsAgainst))),
    xgFor: xg.length ? round3(mean(xg)) : null,
    xgGames: xg.length,
  };
}

function measureChange(event, flat, beforeN, afterN, minEach) {
  const { before, after } = windowSlice(flat, event.index, beforeN, afterN);
  const homeAfter = after.filter((match) => match.homeAway === "home");
  const awayAfter = after.filter((match) => match.homeAway === "away");
  const usable = before.length >= minEach && after.length >= minEach;
  const beforePpg = mean(before.map((match) => match.points));
  const afterPpg = mean(after.map((match) => match.points));
  return {
    usable,
    before: sideStats(before),
    after: sideStats(after),
    deltaPpg: usable ? round3(afterPpg - beforePpg) : null,
    badForm: usable && beforePpg < 1,
    homeAfterPpg: homeAfter.length ? round3(mean(homeAfter.map((match) => match.points))) : null,
    awayAfterPpg: awayAfter.length ? round3(mean(awayAfter.map((match) => match.points))) : null,
    homeAfterGames: homeAfter.length,
    awayAfterGames: awayAfter.length,
  };
}

function tierBucket(slug) {
  if (BIG_FIVE.has(slug)) return "bigFive";
  const meta = Object.values(DOMESTIC).find((row) => row.slug === slug);
  if (!meta) return "other";
  if (meta.tier === "second") return "second";
  if (meta.tier === "lower") return "lower";
  return "otherTop";
}

function summariseWindows(measured) {
  const usable = measured.filter((row) => row.measure.usable);
  const bad = usable.filter((row) => row.measure.badForm);
  const buckets = {};
  for (const row of usable) {
    const bucket = tierBucket(row.event.slug);
    if (!buckets[bucket]) buckets[bucket] = [];
    buckets[bucket].push(row);
  }

  function pack(rows) {
    return {
      n: rows.length,
      ppgBefore: round3(mean(rows.map((row) => row.measure.before.ppg))),
      ppgAfter: round3(mean(rows.map((row) => row.measure.after.ppg))),
      deltaPpg: round3(mean(rows.map((row) => row.measure.deltaPpg))),
      goalsForBefore: round3(mean(rows.map((row) => row.measure.before.goalsFor))),
      goalsForAfter: round3(mean(rows.map((row) => row.measure.after.goalsFor))),
      goalsAgainstBefore: round3(mean(rows.map((row) => row.measure.before.goalsAgainst))),
      goalsAgainstAfter: round3(mean(rows.map((row) => row.measure.after.goalsAgainst))),
      xgForBefore: round3(mean(rows.map((row) => row.measure.before.xgFor))),
      xgForAfter: round3(mean(rows.map((row) => row.measure.after.xgFor))),
      homeAfterPpg: round3(mean(rows.map((row) => row.measure.homeAfterPpg))),
      awayAfterPpg: round3(mean(rows.map((row) => row.measure.awayAfterPpg))),
    };
  }

  const byTier = {};
  for (const [bucket, rows] of Object.entries(buckets)) {
    byTier[bucket] = pack(rows);
  }

  return {
    usable: pack(usable),
    badForm: pack(bad),
    notBadForm: pack(usable.filter((row) => !row.measure.badForm)),
    byTier,
  };
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * For each usable real change, cut a no-change team at the same games-before
 * count when that team is long enough.
 */
function placeboDeltas(noChangeTracks, realMeasured, beforeN, afterN, minEach, seed = 20261209) {
  const rand = mulberry32(seed);
  const pool = noChangeTracks.filter((track) => track.flat.length >= minEach * 2);
  const deltas = [];
  for (const row of realMeasured) {
    if (!row.measure.usable) continue;
    const need = row.event.gamesBeforeTrack;
    const eligible = pool.filter((track) => track.flat.length >= need + minEach && need >= minEach);
    if (!eligible.length || need < minEach) continue;
    const track = eligible[Math.floor(rand() * eligible.length)];
    const index = Math.min(need, track.flat.length - minEach);
    const before = track.flat.slice(Math.max(0, index - beforeN), index);
    const after = track.flat.slice(index, index + afterN);
    if (before.length < minEach || after.length < minEach) continue;
    const beforePpg = mean(before.map((match) => match.points));
    const afterPpg = mean(after.map((match) => match.points));
    deltas.push(afterPpg - beforePpg);
  }
  return {
    n: deltas.length,
    deltaPpg: round3(mean(deltas)),
  };
}

function afterBands(measuredTracks) {
  const bands = [
    { id: "games1to3", from: 0, to: 3, need: 3 },
    { id: "games4to6", from: 3, to: 6, need: 6 },
    { id: "games7to10", from: 6, to: 10, need: 10 },
  ];
  const out = {};
  for (const band of bands) {
    const rows = [];
    for (const row of measuredTracks) {
      const after = row.flat.slice(row.event.index + band.from, row.event.index + band.to);
      if (row.event.gamesAfterTrack < band.need || after.length < band.to - band.from) continue;
      rows.push(mean(after.map((match) => match.points)));
    }
    out[band.id] = { n: rows.length, ppg: round3(mean(rows)) };
  }
  return out;
}

function evaluateGate({
  effectiveFirstChangePerTeamSeason,
  usablePairs,
  nullRate,
  flipFlopShare,
  bigFiveEffective,
}) {
  const reasons = [];
  if (effectiveFirstChangePerTeamSeason < 70) {
    reasons.push("Fewer than 70 teams with an effective manager change.");
  }
  if (usablePairs < 45) {
    reasons.push("Fewer than 45 changes with at least 3 games before and 3 after in a 5 game window.");
  }
  if (nullRate > 0.2) {
    reasons.push("Coach ID missing on more than 20% of team slots.");
  }
  return {
    pass: reasons.length === 0,
    reasons,
    leadAllLeagues: bigFiveEffective < 10,
    flipFlopCaveat: flipFlopShare > 0.15,
  };
}

function appearanceFromFixture(fixture, side) {
  const home = side === "home";
  const teamId = home ? fixture.homeID : fixture.awayID;
  const coachId = home ? fixture.coach_a_ID : fixture.coach_b_ID;
  const goalsFor = home ? Number(fixture.homeGoalCount) : Number(fixture.awayGoalCount);
  const goalsAgainst = home ? Number(fixture.awayGoalCount) : Number(fixture.homeGoalCount);
  const xgRaw = home ? Number(fixture.team_a_xg) : Number(fixture.team_b_xg);
  let points = 0;
  if (goalsFor > goalsAgainst) points = 3;
  else if (goalsFor === goalsAgainst) points = 1;
  return {
    teamId,
    coachId: coachId || null,
    date: fixture.date_unix,
    matchId: fixture.id,
    gameWeek: fixture.game_week,
    homeAway: side,
    opponent: home ? fixture.away_name : fixture.home_name,
    teamName: home ? fixture.home_name : fixture.away_name,
    points,
    goalsFor,
    goalsAgainst,
    xg: Number.isFinite(xgRaw) && xgRaw >= 0 ? xgRaw : null,
    competitionId: fixture.competition_id,
    season: fixture.season,
  };
}

function analyzeFixtures(fixtures) {
  const seen = new Set();
  const matches = [];
  let duplicatesDropped = 0;
  let incompleteSkipped = 0;
  let outOfScope = 0;

  for (const fixture of fixtures) {
    if (!fixture || fixture.status !== "complete") {
      incompleteSkipped += 1;
      continue;
    }
    if (seen.has(fixture.id)) {
      duplicatesDropped += 1;
      continue;
    }
    seen.add(fixture.id);
    if (!DOMESTIC[fixture.competition_id]) {
      outOfScope += 1;
      continue;
    }
    matches.push(fixture);
  }

  let slots = 0;
  let nullSlots = 0;
  const nullByCompetition = {};
  const tracks = new Map();

  for (const fixture of matches) {
    const meta = DOMESTIC[fixture.competition_id];
    for (const side of ["home", "away"]) {
      slots += 1;
      const row = appearanceFromFixture(fixture, side);
      const compKey = String(fixture.competition_id);
      if (!nullByCompetition[compKey]) {
        nullByCompetition[compKey] = { slug: meta.slug, slots: 0, nullSlots: 0 };
      }
      nullByCompetition[compKey].slots += 1;
      if (!row.teamId || !row.coachId) {
        nullSlots += 1;
        nullByCompetition[compKey].nullSlots += 1;
        continue;
      }
      const key = `${row.teamId}|${row.competitionId}|${row.season}`;
      if (!tracks.has(key)) {
        tracks.set(key, {
          key,
          teamId: row.teamId,
          teamName: row.teamName,
          competitionId: row.competitionId,
          slug: meta.slug,
          competition: meta.name,
          season: row.season,
          tier: tierBucket(meta.slug),
          rows: [],
        });
      }
      const track = tracks.get(key);
      if (row.teamName) track.teamName = row.teamName;
      track.rows.push(row);
    }
  }

  const rawRows = [];
  const effectiveRows = [];
  const flaggedRows = [];
  const measuredTracks = [];
  const noChangeTracks = [];
  let rawChangeEvents = 0;
  let flipFlopsRemoved = 0;
  let caretakerStintsCollapsed = 0;

  for (const track of tracks.values()) {
    const normalized = normalizeTrack(track.rows, {
      teamId: track.teamId,
      teamName: track.teamName,
      competitionId: track.competitionId,
      slug: track.slug,
      competition: track.competition,
      season: track.season,
      tier: track.tier,
    });
    rawChangeEvents += normalized.rawChanges.length;
    flipFlopsRemoved += normalized.flipFlops.length;
    caretakerStintsCollapsed += normalized.caretakers.length;

    normalized.rawChanges.forEach((change, index) => {
      rawRows.push({
        ...trackMeta(track),
        changeIndex: index + 1,
        ...change,
      });
    });
    for (const flag of normalized.flipFlops) {
      flaggedRows.push({ ...trackMeta(track), ...flag });
    }
    for (const flag of normalized.caretakers) {
      flaggedRows.push({ ...trackMeta(track), ...flag });
    }

    if (!normalized.events.length) {
      noChangeTracks.push({ flat: normalized.flat, ...trackMeta(track) });
      continue;
    }

    normalized.events.forEach((event, index) => {
      const measure5 = measureChange(event, normalized.flat, PPG_WINDOW, PPG_WINDOW, MIN_GAMES_EACH_SIDE);
      const measure3 = measureChange(event, normalized.flat, 3, 3, MIN_GAMES_EACH_SIDE);
      const row = {
        event: { ...event, changeNumber: index + 1, isFirst: index === 0 },
        measure: measure5,
        measure3,
        flat: normalized.flat,
      };
      measuredTracks.push(row);
      effectiveRows.push({
        ...trackMeta(track),
        changeNumber: index + 1,
        isFirst: index === 0,
        outgoingCoachId: event.outgoingCoachId,
        incomingCoachId: event.incomingCoachId,
        changeUnix: event.changeUnix,
        firstMatchIdUnderNewCoach: event.firstMatchIdUnderNewCoach,
        caretakerCollapsed: event.caretakerCollapsed,
        caretakerCoachId: event.caretakerCoachId,
        caretakerTenureDays: event.caretakerTenureDays,
        caretakerMatches: event.caretakerMatches,
        gamesBeforeTrack: event.gamesBeforeTrack,
        gamesAfterTrack: event.gamesAfterTrack,
        usable5: measure5.usable,
        ppgBefore5: measure5.before.ppg,
        ppgAfter5: measure5.after.ppg,
        deltaPpg5: measure5.deltaPpg,
        badForm: measure5.badForm,
      });
    });
  }

  const firstEvents = measuredTracks.filter((row) => row.event.isFirst);
  const window5 = summariseWindows(measuredTracks);
  const window5First = summariseWindows(firstEvents);
  const window3 = summariseWindows(
    measuredTracks.map((row) => ({ event: row.event, measure: row.measure3 }))
  );
  const placebo = placeboDeltas(
    noChangeTracks,
    measuredTracks,
    PPG_WINDOW,
    PPG_WINDOW,
    MIN_GAMES_EACH_SIDE
  );
  const nullRate = slots ? nullSlots / slots : 0;
  const flipFlopShare = rawChangeEvents ? flipFlopsRemoved / rawChangeEvents : 0;
  const bigFiveEffective = measuredTracks.filter((row) => row.event.tier === "bigFive").length;
  const gate = evaluateGate({
    effectiveFirstChangePerTeamSeason: firstEvents.length,
    usablePairs: window5.usable.n,
    nullRate,
    flipFlopShare,
    bigFiveEffective,
  });

  const dates = matches.map((fixture) => fixture.date_unix).filter(Boolean).sort((a, b) => a - b);

  return {
    definitions: {
      caretakerMaxDays: CARETAKER_MAX_DAYS,
      ppgWindow: PPG_WINDOW,
      minGamesEachSide: MIN_GAMES_EACH_SIDE,
      caretaker:
        "A coach stint that is not the last in the track, and whose first match is fewer than 14 days before the next coach's first match, is a caretaker. The change that counts runs from the previous coach to the coach after the caretaker.",
      flipFlop:
        "Three consecutive stints A, B, A are removed. The middle stint is not a managerial change.",
      nullCoach: "A team slot with no coach ID is left out of that team's track.",
      firstGame:
        "The first match in the cache under a coach is not a change, because there is no previous coach ID to compare.",
    },
    source: "scripts/output/backtest-cache",
    from: dates.length ? dates[0] : null,
    to: dates.length ? dates[dates.length - 1] : null,
    completedDomesticMatches: matches.length,
    duplicatesDropped,
    incompleteSkipped,
    outOfScope,
    teamSlots: slots,
    nullCoachSlots: nullSlots,
    nullRate: round3(nullRate),
    nullByCompetition,
    teamSeasonTracks: tracks.size,
    rawChangeEvents,
    naiveFirstChangePerTeamSeason: rawRows.filter((row) => row.changeIndex === 1).length,
    flipFlopsRemoved,
    flipFlopShare: round3(flipFlopShare),
    caretakerStintsCollapsed,
    effectiveChangeEvents: measuredTracks.length,
    effectiveFirstChangePerTeamSeason: firstEvents.length,
    bigFiveEffectiveChanges: bigFiveEffective,
    window5,
    window5First,
    window3,
    placebo,
    afterBands: afterBands(measuredTracks),
    gate,
    rawRows,
    effectiveRows,
    flaggedRows,
  };
}

function trackMeta(track) {
  return {
    teamId: track.teamId,
    teamName: track.teamName,
    competitionId: track.competitionId,
    slug: track.slug,
    competition: track.competition,
    season: track.season,
    tier: track.tier,
  };
}

function csvEscape(value) {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(rows) {
  if (!rows.length) return "";
  const headers = [];
  const seen = new Set();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvEscape(row[header])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

function formatUnix(unix) {
  if (!unix) return "";
  const date = new Date(unix * 1000);
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const yy = String(date.getUTCFullYear()).slice(2);
  return `${dd}/${mm}/${yy}`;
}

function formatRate(rate) {
  if (rate === null || rate === undefined) return "n/a";
  return `${round2(rate * 100)}%`;
}

function buildReport(summary) {
  const lines = [];
  lines.push("New manager bounce: go / no-go");
  lines.push(`Cache window: ${formatUnix(summary.from)} to ${formatUnix(summary.to)}`);
  lines.push(`Domestic completed matches: ${summary.completedDomesticMatches}`);
  lines.push("");
  lines.push("Naive coach-ID switches (before caretaker and flip-flop rules)");
  lines.push("  Same domestic set as the effective counts. Cups, including Copa Libertadores, are out.");
  lines.push(`  All change events: ${summary.rawChangeEvents}`);
  lines.push(`  First change per team and season: ${summary.naiveFirstChangePerTeamSeason}`);
  lines.push("");
  lines.push("After the rules");
  lines.push(`  Flip-flop episodes removed: ${summary.flipFlopsRemoved} (${formatRate(summary.flipFlopShare)} of raw changes)`);
  lines.push(`  Caretaker stints collapsed: ${summary.caretakerStintsCollapsed}`);
  lines.push(`  Effective change events: ${summary.effectiveChangeEvents}`);
  lines.push(`  Teams with an effective change: ${summary.effectiveFirstChangePerTeamSeason}`);
  lines.push(`  Big-five effective changes: ${summary.bigFiveEffectiveChanges}`);
  lines.push(`  Coach ID missing: ${formatRate(summary.nullRate)} of team slots`);
  lines.push("");
  const usable = summary.window5.usable;
  lines.push("Five-game window, at least 3 games each side, all effective changes");
  lines.push(`  Pairs: ${usable.n}`);
  lines.push(`  PPG before ${usable.ppgBefore}, after ${usable.ppgAfter}, change ${usable.deltaPpg}`);
  lines.push(`  Bad-form sackings (before PPG under 1.00): ${summary.window5.badForm.n}, before ${summary.window5.badForm.ppgBefore}, after ${summary.window5.badForm.ppgAfter}, change ${summary.window5.badForm.deltaPpg}`);
  lines.push(`  Not in bad form: ${summary.window5.notBadForm.n}, before ${summary.window5.notBadForm.ppgBefore}, after ${summary.window5.notBadForm.ppgAfter}, change ${summary.window5.notBadForm.deltaPpg}`);
  if (summary.afterBands) {
    lines.push(
      `  Games 1 to 3 after: n ${summary.afterBands.games1to3.n}, PPG ${summary.afterBands.games1to3.ppg}`
    );
    lines.push(
      `  Games 4 to 6 after: n ${summary.afterBands.games4to6.n}, PPG ${summary.afterBands.games4to6.ppg}`
    );
    lines.push(
      `  Games 7 to 10 after: n ${summary.afterBands.games7to10.n}, PPG ${summary.afterBands.games7to10.ppg}`
    );
  }
  lines.push(`  Placebo cuts on teams with no change: n ${summary.placebo.n}, change ${summary.placebo.deltaPpg}`);
  lines.push("");
  lines.push(`Gate: ${summary.gate.pass ? "PASS" : "FAIL"}`);
  if (summary.gate.reasons.length) {
    for (const reason of summary.gate.reasons) lines.push(`  ${reason}`);
  }
  if (summary.gate.leadAllLeagues) {
    lines.push("  Lead the article on all covered leagues. The big five sample is under 10 changes.");
  }
  if (summary.gate.flipFlopCaveat) {
    lines.push("  Flip-flops are more than 15% of raw changes. Say so in the methodology.");
  }
  lines.push("");
  lines.push("Tier buckets (usable five-game pairs)");
  for (const [bucket, pack] of Object.entries(summary.window5.byTier)) {
    lines.push(`  ${bucket}: n ${pack.n}, before ${pack.ppgBefore}, after ${pack.ppgAfter}, change ${pack.deltaPpg}`);
  }
  return `${lines.join("\n")}\n`;
}

module.exports = {
  CARETAKER_MAX_DAYS,
  PPG_WINDOW,
  MIN_GAMES_EACH_SIDE,
  BIG_FIVE,
  DOMESTIC,
  buildStints,
  removeFlipFlops,
  collapseCaretakers,
  normalizeTrack,
  measureChange,
  analyzeFixtures,
  evaluateGate,
  toCsv,
  formatUnix,
  buildReport,
  tierBucket,
};
