import {
  buildBttsFixturesIntro,
  buildFixturesHighIntro,
  buildHighestScoringLeaguesIntro,
  buildHomepageTodayLinks,
  STAT_PAGE_SEO,
} from "./statPageSeoConfig";

describe("stat hub intros", () => {
  test("names the live BTTS leader", () => {
    const intro = buildBttsFixturesIntro([
      { name: "Bournemouth", bttsPercentage: 72, played: 12 },
      { name: "Leeds", bttsPercentage: 40, played: 12 },
    ]);

    expect(intro).toContain("Bournemouth lead the Both Teams To Score table at 72%");
    expect(intro).toContain("from 12 matches");
  });

  test("names the live Over 2.5 team", () => {
    const intro = buildFixturesHighIntro([
      { team: "Leeds United", averageGoals: 3.4, over25Percentage: 80 },
      { team: "Burnley", averageGoals: 2.1, over25Percentage: 40 },
    ]);

    expect(intro).toContain("Leeds United average 3.4 goals");
    expect(intro).toContain("80%");
  });

  test("names the highest-scoring league", () => {
    const intro = buildHighestScoringLeaguesIntro([
      { league: "Eredivisie", averageGoals: 3.21, over25Percentage: 64 },
      { league: "Ligue 1", averageGoals: 2.4, over25Percentage: 48 },
    ]);

    expect(intro).toContain("Eredivisie are the highest-scoring league");
    expect(intro).toContain("3.21 goals");
    expect(intro).toContain("Ligue 1 are the lowest at 2.40.");
  });

  test("folds the leader's other records into one sentence", () => {
    const intro = buildHighestScoringLeaguesIntro([
      {
        league: "Eredivisie",
        averageGoals: 3.75,
        over25Percentage: 71,
        bttsPercentage: 69,
        goalsSecondHalf: 2.1,
      },
      {
        league: "Bundesliga",
        averageGoals: 3.43,
        bttsPercentage: 59,
        goalsSecondHalf: 2.01,
      },
      { league: "Scottish Championship", averageGoals: 2.33, bttsPercentage: 42 },
    ]);

    expect(intro).toBe(
      "Eredivisie are the highest-scoring league we cover at 3.75 goals a match, and have the highest Over 2.5 rate at 71%. They also have the highest BTTS rate (69%) and the most second-half goals (2.10 a match). Scottish Championship are the lowest at 2.33."
    );
  });

  test("names other leagues that lead BTTS or second-half goals", () => {
    const intro = buildHighestScoringLeaguesIntro([
      { league: "Eredivisie", averageGoals: 3.75, bttsPercentage: 60 },
      { league: "MLS", averageGoals: 3.2, bttsPercentage: 63, goalsSecondHalf: 1.8 },
    ]);

    expect(intro).toContain(
      "MLS have the highest BTTS rate (63%) and the most second-half goals (1.80 a match)."
    );
  });

  test("names another league that leads Over 2.5", () => {
    const intro = buildHighestScoringLeaguesIntro([
      { league: "Eredivisie", averageGoals: 3.75, over25Percentage: 71 },
      {
        league: "Bundesliga",
        averageGoals: 3.43,
        over25Percentage: 74,
        bttsPercentage: 59,
        goalsSecondHalf: 2.01,
      },
    ]);

    expect(intro).toContain("at 3.75 goals a match, with an Over 2.5 rate of 71%.");
    expect(intro).toContain(
      "Bundesliga have the highest Over 2.5 rate (74%), the highest BTTS rate (59%) and the most second-half goals (2.01 a match)."
    );
  });

  test("calls a shared Over 2.5 lead joint-highest", () => {
    const intro = buildHighestScoringLeaguesIntro([
      { league: "Eredivisie", averageGoals: 3.75, over25Percentage: 71 },
      { league: "Swiss Super League", averageGoals: 3.6, over25Percentage: 71 },
    ]);

    expect(intro).toContain("and have the joint-highest Over 2.5 rate at 71%.");
  });

  test("adds the BTTS league leader and tail to the BTTS intro", () => {
    const intro = buildBttsFixturesIntro(
      [{ name: "Bournemouth", bttsPercentage: 72, played: 12 }],
      [
        { league: "Eredivisie", bttsPercentage: 69 },
        { league: "Scottish Championship", bttsPercentage: 42 },
      ]
    );

    expect(intro).toContain(
      "Of the leagues we cover, Eredivisie have the highest BTTS rate at 69%, and Scottish Championship the lowest at 42%."
    );
  });

  test("falls back to the static intro when rows are empty", () => {
    expect(buildBttsFixturesIntro([])).toBe(STAT_PAGE_SEO.bttsFixtures.intro);
    expect(buildFixturesHighIntro([])).toBe(STAT_PAGE_SEO.fixturesHigh.intro);
    expect(buildHighestScoringLeaguesIntro([])).toBe(
      STAT_PAGE_SEO.highestScoringLeagues.intro
    );
  });

  test("builds homepage links from the live leaders", () => {
    const links = buildHomepageTodayLinks({
      bttsTeams: [{ name: "Bournemouth", bttsPercentage: 72 }],
      o25Teams: [{ team: "Leeds United", averageGoals: 3.4 }],
      leagues: [{ league: "Eredivisie", averageGoals: 3.21 }],
    });

    expect(links.map((link) => link.detail)).toEqual([
      "Bournemouth 72%",
      "Leeds United 3.4 goals",
      "Eredivisie 3.21",
    ]);
    expect(links.map((link) => link.href)).toEqual([
      "/bttsfixtures/",
      "/fixtureshigh/",
      "/highest-scoring-leagues/",
    ]);
  });
});
