import { buildFirstScreenFixtures } from "./firstScreenFixtures";

function league(name, id) {
  return { name, element: { id } };
}

function game(id, competitionId, home, away, unix) {
  return {
    id,
    competition_id: competitionId,
    home_name: home,
    away_name: away,
    date_unix: unix,
    odds_ft_1: 1.5,
    odds_ft_x: 4,
    odds_ft_2: 6,
    home_image: "home.png",
    away_image: "away.png",
    status: "incomplete",
  };
}

const leagues = [
  league("Premier League", 1),
  league("Championship", 2),
  league("Serie A", 3),
  league("Bundesliga", 4),
];

describe("first screen fixtures", () => {
  test("starts with the first league that has matches, not a fixed league", () => {
    const screen = buildFirstScreenFixtures(
      [
        game(1, 3, "Milan", "Roma", 100),
        game(2, 3, "Napoli", "Lazio", 200),
        game(3, 3, "Juventus", "Inter", 300),
        game(4, 3, "Atalanta", "Fiorentina", 400),
        game(5, 3, "Torino", "Bologna", 500),
        game(6, 3, "Lecce", "Genoa", 600),
        game(7, 4, "Bayern", "Dortmund", 50),
      ],
      leagues
    );

    expect(screen.map((match) => match.homeTeam)).toEqual([
      "Milan",
      "Napoli",
      "Juventus",
      "Atalanta",
      "Torino",
      "Lecce",
    ]);
    expect(screen[0].leagueName).toBe("Serie A");
    expect(screen[1].leagueName).toBeNull();
    expect(screen.some((match) => match.homeTeam === "Bayern")).toBe(false);
  });

  test("adds the next league when the first one does not fill the screen", () => {
    const screen = buildFirstScreenFixtures(
      [
        game(1, 3, "Milan", "Roma", 100),
        game(2, 4, "Bayern", "Dortmund", 50),
      ],
      leagues
    );

    expect(screen.map((match) => match.leagueDesc)).toEqual(["Serie A", "Bundesliga"]);
  });

  test("stops after the first league when that league already fills the screen", () => {
    const games = Array.from({ length: 8 }, (_, index) =>
      game(index + 1, 1, `Home ${index}`, `Away ${index}`, 100 + index)
    );
    games.push(game(99, 2, "Leeds", "Middlesbrough", 50));

    const screen = buildFirstScreenFixtures(games, leagues);

    expect(screen).toHaveLength(8);
    expect(screen[0].leagueName).toBe("Premier League");
    expect(screen.some((match) => match.homeTeam === "Leeds")).toBe(false);
  });

  test("drops youth teams and keeps odds on the row", () => {
    const screen = buildFirstScreenFixtures(
      [
        game(1, 3, "Milan U21", "Roma", 100),
        game(2, 3, "Milan", "Roma", 200),
      ],
      leagues
    );

    expect(screen).toHaveLength(1);
    expect(screen[0].homeTeam).toBe("Milan");
    expect(screen[0].fractionHome).toBeTruthy();
    expect(screen[0].fractionHome).not.toBe("-");
    expect(screen[0].shell).toBe(true);
  });
});
