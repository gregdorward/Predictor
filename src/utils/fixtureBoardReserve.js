import {
  FIRST_SCREEN_MAX_LEAGUES,
  FIRST_SCREEN_MIN_FIXTURES,
} from "../logic/firstScreenFixtures";

/** Collapsed `.individualFixturefalse` row (padding + teams + odds). */
export const FIXTURE_SKELETON_ROW_PX = 156;
/** `.leagueName` bar including its top margin. */
export const FIXTURE_SKELETON_LEAGUE_PX = 72;
/** Free-tier strip, date buttons, and options control above the list. */
export const FIXTURE_SKELETON_CHROME_PX = 248;

export function fixtureListReserveMinHeightPx({
  rows = FIRST_SCREEN_MIN_FIXTURES,
  leagues = FIRST_SCREEN_MAX_LEAGUES,
} = {}) {
  const leagueBars = Math.min(Math.max(1, leagues), rows);
  return leagueBars * FIXTURE_SKELETON_LEAGUE_PX + rows * FIXTURE_SKELETON_ROW_PX;
}

export function fixtureBoardReserveMinHeightPx({
  rows = FIRST_SCREEN_MIN_FIXTURES,
  leagues = FIRST_SCREEN_MAX_LEAGUES,
  chromePx = FIXTURE_SKELETON_CHROME_PX,
} = {}) {
  return chromePx + fixtureListReserveMinHeightPx({ rows, leagues });
}

export function fixtureBoardReserveCssVars({
  rows = FIRST_SCREEN_MIN_FIXTURES,
  leagues = FIRST_SCREEN_MAX_LEAGUES,
} = {}) {
  const leagueBars = Math.min(Math.max(1, leagues), rows);
  return {
    "--fixture-skeleton-rows": String(rows),
    "--fixture-skeleton-leagues": String(leagueBars),
    "--fixture-list-reserve-min": `${fixtureListReserveMinHeightPx({ rows, leagues })}px`,
    "--fixture-board-reserve-min": `${fixtureBoardReserveMinHeightPx({ rows, leagues })}px`,
  };
}

/** Split first-screen rows across up to `leagues` groups (for skeleton markup). */
export function firstScreenSkeletonRowGroups(
  rows = FIRST_SCREEN_MIN_FIXTURES,
  leagues = FIRST_SCREEN_MAX_LEAGUES
) {
  const leagueCount = Math.min(Math.max(1, leagues), rows);
  const groups = [];
  let remaining = rows;
  for (let index = 0; index < leagueCount; index += 1) {
    const leaguesLeft = leagueCount - index;
    const rowCount =
      index === leagueCount - 1
        ? remaining
        : Math.max(1, Math.floor(remaining / leaguesLeft));
    groups.push(rowCount);
    remaining -= rowCount;
  }
  return groups;
}