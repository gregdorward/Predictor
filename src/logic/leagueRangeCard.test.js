import { buildLeagueRangeCard } from "./leagueRangeCard";

function row(name, values, played = 80) {
  return {
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    played,
    ...values,
  };
}

describe("buildLeagueRangeCard", () => {
  test("takes four leagues at each end and counts the ones between", () => {
    const competitions = [
      row("Alpha", { avgGoals: 3.4 }),
      row("Bravo", { avgGoals: 3.2 }),
      row("Charlie", { avgGoals: 3.1 }),
      row("Delta", { avgGoals: 3.0 }),
      row("Echo", { avgGoals: 2.6 }),
      row("Foxtrot", { avgGoals: 2.4 }),
      row("Golf", { avgGoals: 2.2 }),
      row("Hotel", { avgGoals: 2.0 }),
      row("India", { avgGoals: 1.8 }),
      row("Juliet", { avgGoals: 1.6 }),
    ];

    const card = buildLeagueRangeCard(competitions, "avgGoals", {
      generatedAt: "2026-08-30T05:30:00.000Z",
    });

    expect(card.available).toBe(true);
    expect(card.label).toBe("Goals per game");
    expect(card.high.map((entry) => entry.name)).toEqual([
      "Alpha",
      "Bravo",
      "Charlie",
      "Delta",
    ]);
    expect(card.high.map((entry) => entry.valueLabel)).toEqual([
      "3.40",
      "3.20",
      "3.10",
      "3.00",
    ]);
    expect(card.low.map((entry) => entry.name)).toEqual([
      "Juliet",
      "India",
      "Hotel",
      "Golf",
    ]);
    expect(card.gapLine).toBe("2 other leagues sit between 2.20 and 3.00.");
    expect(card.tieLine).toBeNull();
    expect(card.trustLine).toBe(
      "10 leagues with 30 or more matches. Data updated 30 August 2026."
    );
  });

  test("leaves out small samples and missing figures", () => {
    const competitions = [
      row("High", { avgGoals: 3.5, cards: 2.5 }, 60),
      row("Thin", { avgGoals: 4.2, cards: 9 }, 12),
      row("Blank", { avgGoals: null, cards: null }, 50),
      row("Low", { avgGoals: 2.1, cards: 4.5 }, 45),
    ];

    const goals = buildLeagueRangeCard(competitions, "avgGoals");
    expect(goals.high.map((entry) => entry.name)).toEqual(["High"]);
    expect(goals.low.map((entry) => entry.name)).toEqual(["Low"]);
    expect(goals.gapLine).toBe("Every league with 30 or more matches is listed.");

    const cards = buildLeagueRangeCard(competitions, "cards");
    expect(cards.high.map((entry) => entry.name)).toEqual(["Low"]);
    expect(cards.low.map((entry) => entry.name)).toEqual(["High"]);
    expect(cards.high[0].valueLabel).toBe("4.50");
  });

  test("says how many leagues share a cutoff that the four names cannot hold", () => {
    const competitions = [
      row("Alpha", { avgGoals: 3.4 }),
      row("Bravo", { avgGoals: 3.2 }),
      row("Charlie", { avgGoals: 3.1 }),
      row("Delta", { avgGoals: 2.8 }),
      row("Echo", { avgGoals: 2.8 }),
      row("Foxtrot", { avgGoals: 2.8 }),
      row("Golf", { avgGoals: 2.1 }),
      row("Hotel", { avgGoals: 1.9 }),
      row("India", { avgGoals: 1.7 }),
      row("Juliet", { avgGoals: 1.5 }),
    ];

    const card = buildLeagueRangeCard(competitions, "avgGoals");

    expect(card.high.map((entry) => entry.name)).toEqual([
      "Alpha",
      "Bravo",
      "Charlie",
      "Delta",
    ]);
    expect(card.gapLine).toBe("2 other leagues sit between these groups.");
    expect(card.tieLine).toBe("3 leagues are level at 2.80.");
  });

  test("names a shared low-end cutoff as well", () => {
    const competitions = [
      row("Alpha", { btts: 80 }),
      row("Bravo", { btts: 70 }),
      row("Charlie", { btts: 60 }),
      row("Delta", { btts: 55 }),
      row("Echo", { btts: 40 }),
      row("Foxtrot", { btts: 40 }),
      row("Golf", { btts: 40 }),
      row("Hotel", { btts: 30 }),
      row("India", { btts: 20 }),
    ];

    const card = buildLeagueRangeCard(competitions, "btts");

    expect(card.low[0].valueLabel).toBe("20%");
    expect(card.tieLine).toBe("3 leagues are level at 40%.");
    expect(card.gapLine).toBe("1 other league sits between these groups.");
  });

  test("breaks ties by league name and reports a flat table as level", () => {
    const competitions = [
      row("Bravo", { avgGoals: 2 }),
      row("Alpha", { avgGoals: 2 }),
      row("Delta", { avgGoals: 2 }),
      row("Charlie", { avgGoals: 2 }),
    ];

    const card = buildLeagueRangeCard(competitions, "avgGoals");

    expect(card.high.map((entry) => entry.name)).toEqual(["Alpha", "Bravo"]);
    expect(card.low.map((entry) => entry.name)).toEqual(["Charlie", "Delta"]);
    expect(card.gapLine).toBe("All 4 leagues are level at 2.00.");
    expect(card.tieLine).toBeNull();
  });

  test("shrinks each end when fewer than eight leagues qualify", () => {
    const competitions = [3.2, 2.8, 2.4, 2.1, 1.9].map((avgGoals, index) =>
      row(`League ${index + 1}`, { avgGoals })
    );

    const card = buildLeagueRangeCard(competitions, "avgGoals");

    expect(card.high).toHaveLength(2);
    expect(card.low).toHaveLength(2);
    expect(card.low.map((entry) => entry.name)).toEqual(["League 5", "League 4"]);
    expect(card.gapLine).toBe("1 other league sits between 2.10 and 2.80.");
  });

  test("refuses a range when fewer than two leagues qualify", () => {
    const card = buildLeagueRangeCard(
      [row("Only", { cards: 3.2 }, 40), row("Thin", { cards: 8 }, 4)],
      "cards"
    );

    expect(card.available).toBe(false);
    expect(card.message).toMatch(/Cards per game needs at least two leagues/);
  });

  test("ignores an unknown column", () => {
    const card = buildLeagueRangeCard([row("Alpha", { avgGoals: 3 })], "country");
    expect(card.available).toBe(false);
    expect(card.label).toBeNull();
  });
});
