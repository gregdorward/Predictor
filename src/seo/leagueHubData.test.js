import { buildOverviewRow, readHalfGoalAverages } from "./competitionOverviewData";
import { buildBttsLeagueRows, buildScoringLeagueTables, overviewDate } from "./leagueHubData";

const premierLeaguePayload = {
  id: 17146,
  country: "England",
  division: 1,
  matchesCompleted: 140,
  seasonAVG_overall: 2.75,
  seasonBTTSPercentage: 51,
  seasonOver25Percentage_overall: 49,
  seasonUnder25Percentage_overall: 51,
  goalTimingDisabled: 0,
  goals_min_0_to_15: 54,
  goals_min_16_to_30: 50,
  goals_min_31_to_45: 65,
  goals_min_46_to_60: 73,
  goals_min_61_to_75: 55,
  goals_min_76_to_90: 88,
};

function row(slug, overrides) {
  return {
    slug,
    name: slug,
    country: "England",
    division: 1,
    played: 100,
    avgGoals: 2.5,
    btts: 50,
    over25: 50,
    under25: 50,
    goalsFirstHalf: null,
    goalsSecondHalf: null,
    ...overrides,
  };
}

describe("half goal averages", () => {
  test("splits the season's goals by half from the 15-minute bands", () => {
    expect(readHalfGoalAverages(premierLeaguePayload)).toEqual({
      goalsFirstHalf: 1.21,
      goalsSecondHalf: 1.54,
    });
  });

  test("lands on the comparison row", () => {
    const overviewRow = buildOverviewRow(premierLeaguePayload, {
      slug: "premier-league",
      name: "Premier League",
    });
    expect(overviewRow.goalsSecondHalf).toBe(1.54);
  });

  test("drops the split when the bands don't add up to the season total", () => {
    expect(
      readHalfGoalAverages({ ...premierLeaguePayload, goals_min_76_to_90: 20 })
    ).toEqual({ goalsFirstHalf: null, goalsSecondHalf: null });
  });

  test("drops the split when goal timing is switched off or a band is missing", () => {
    expect(
      readHalfGoalAverages({ ...premierLeaguePayload, goalTimingDisabled: 1 })
        .goalsSecondHalf
    ).toBeNull();
    expect(
      readHalfGoalAverages({ ...premierLeaguePayload, goals_min_46_to_60: undefined })
        .goalsSecondHalf
    ).toBeNull();
  });
});

describe("league hub tables", () => {
  const overview = {
    generatedAt: "2026-12-08T05:30:22.618Z",
    competitions: [
      row("eredivisie", { avgGoals: 3.75, btts: 69, goalsSecondHalf: 2.1 }),
      row("champions-league", { country: "Europe", division: -1, avgGoals: 3.34, btts: 56 }),
      row("premier-league", { avgGoals: 2.75, btts: 51, goalsSecondHalf: 1.54 }),
      row("bundesliga", { country: "Germany", avgGoals: 3.43, btts: 59, goalsSecondHalf: 2.01 }),
      row("scottish-championship", { country: "Scotland", division: 2, avgGoals: 2.33, btts: 42 }),
      row("serie-b", { country: "Italy", division: 2, avgGoals: 2.66, btts: 59 }),
    ],
  };

  test("leaves continental competitions out and lists each league once", () => {
    const { highest, lowest } = buildScoringLeagueTables(overview);

    expect(highest.map((league) => league.slug)).toEqual([
      "eredivisie",
      "bundesliga",
      "premier-league",
    ]);
    expect(lowest.map((league) => league.slug)).toEqual([
      "scottish-championship",
      "serie-b",
    ]);
  });

  test("ranks second-half goals only where the split exists", () => {
    const { secondHalf } = buildScoringLeagueTables(overview);
    expect(secondHalf.map((league) => league.slug)).toEqual([
      "eredivisie",
      "bundesliga",
      "premier-league",
    ]);
  });

  test("ranks Over 2.5 by its own rate rather than goals per match", () => {
    const { over25 } = buildScoringLeagueTables({
      competitions: [
        row("eredivisie", { avgGoals: 3.75, over25: 71 }),
        row("bundesliga", { avgGoals: 3.43, over25: 74 }),
        row("champions-league", { country: "Europe", division: -1, over25: 90 }),
        row("premier-league", { avgGoals: 2.75, over25: null }),
      ],
    });
    expect(over25.map((league) => league.slug)).toEqual(["bundesliga", "eredivisie"]);
  });

  test("ranks BTTS by league, highest first", () => {
    const rows = buildBttsLeagueRows(overview);
    expect(rows[0]).toMatchObject({ slug: "eredivisie", bttsPercentage: 69 });
    expect(rows.at(-1).slug).toBe("scottish-championship");
    expect(rows.some((league) => league.slug === "champions-league")).toBe(false);
  });

  test("returns empty tables when the overview is missing", () => {
    expect(buildScoringLeagueTables(null)).toEqual({
      highest: [],
      lowest: [],
      over25: [],
      secondHalf: [],
    });
    expect(buildBttsLeagueRows(null)).toEqual([]);
    expect(overviewDate(overview)).toBe("2026-12-08");
    expect(overviewDate(null)).toBeNull();
  });
});
