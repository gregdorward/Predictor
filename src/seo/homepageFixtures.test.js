import { formatLondonKickOff, selectHomepageFixtures } from "./homepageFixtures";

describe("homepage fixture list", () => {
  test("formats kick-off in UK time", () => {
    const utc = Date.UTC(2026, 5, 2, 14, 0, 0) / 1000;
    expect(formatLondonKickOff(utc)).toBe("15:00");
    expect(formatLondonKickOff(null)).toBe("TBC");
  });

  test("keeps board leagues, drops other leagues and youth teams, and sorts by league then kick-off", () => {
    const earlyPremier = Date.UTC(2026, 11, 2, 12, 0, 0) / 1000;
    const laterPremier = Date.UTC(2026, 11, 2, 15, 0, 0) / 1000;
    const earlyChampionship = Date.UTC(2026, 11, 2, 11, 0, 0) / 1000;

    const groups = selectHomepageFixtures([
      {
        id: 3,
        competition_id: 17184,
        home_name: "Leeds",
        away_name: "Middlesbrough",
        date_unix: earlyChampionship,
      },
      {
        id: 2,
        competition_id: 17146,
        home_name: "Arsenal",
        away_name: "Chelsea",
        date_unix: laterPremier,
      },
      {
        id: 1,
        competition_id: 17146,
        home_name: "Liverpool",
        away_name: "Everton",
        date_unix: earlyPremier,
      },
      {
        id: 4,
        competition_id: 99999,
        home_name: "Home",
        away_name: "Away",
        date_unix: earlyPremier,
      },
      {
        id: 5,
        competition_id: 17146,
        home_name: "Arsenal U21",
        away_name: "Chelsea",
        date_unix: earlyPremier,
      },
      {
        id: 6,
        competition_id: 17146,
        home_name: "FBK Balkan",
        away_name: "Everton",
        date_unix: earlyPremier,
      },
    ]);

    expect(groups.map((group) => group.league)).toEqual(["Premier League", "Championship"]);
    expect(groups[0].fixtures.map((fixture) => fixture.home)).toEqual([
      "Liverpool",
      "FBK Balkan",
      "Arsenal",
    ]);
    expect(groups[0].fixtures[0].kickOff).toBe("12:00");
    expect(groups[0].fixtures[0].href).toBe("/fixture/liverpool-vs-everton-1/");
    expect(groups[1].fixtures[0].home).toBe("Leeds");
  });
});
