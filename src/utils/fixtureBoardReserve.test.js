import {
  FIXTURE_SKELETON_CHROME_PX,
  FIXTURE_SKELETON_LEAGUE_PX,
  FIXTURE_SKELETON_ROW_PX,
  firstScreenSkeletonRowGroups,
  fixtureBoardReserveMinHeightPx,
} from "./fixtureBoardReserve";

describe("fixtureBoardReserve", () => {
  test("default reserve matches first-screen fixture count", () => {
    const list =
      4 * FIXTURE_SKELETON_LEAGUE_PX + 6 * FIXTURE_SKELETON_ROW_PX;
    expect(fixtureBoardReserveMinHeightPx()).toBe(
      FIXTURE_SKELETON_CHROME_PX + list
    );
  });

  test("row groups cover every skeleton row", () => {
    const groups = firstScreenSkeletonRowGroups(6, 4);
    expect(groups).toHaveLength(4);
    expect(groups.reduce((sum, n) => sum + n, 0)).toBe(6);
    expect(groups.every((n) => n >= 1)).toBe(true);
  });
});