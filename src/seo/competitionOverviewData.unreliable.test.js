import { buildLeagueRangeCard } from "../logic/leagueRangeCard";
import {
  buildOverviewRow,
  omitUnreliableComparisonMetricsFromOverview,
} from "./competitionOverviewData";

describe("unreliable National League card counts", () => {
  test("drops cards for North and South when a comparison row is built", () => {
    const north = buildOverviewRow(
      {
        cardsAVG_overall: 0.14,
        seasonAVG_overall: 2.4,
        cornersAVG_overall: 9.1,
        matchesCompleted: 80,
        country: "England",
        division: 6,
      },
      { slug: "national-league-north", name: "National League North" }
    );

    expect(north.cards).toBeNull();
    expect(north.avgGoals).toBe(2.4);
    expect(north.corners).toBe(9.1);
  });

  test("keeps a real cards figure for other leagues", () => {
    const row = buildOverviewRow(
      { cardsAVG_overall: 3.4, seasonAVG_overall: 2.7, matchesCompleted: 80 },
      { slug: "national-league", name: "National League" }
    );

    expect(row.cards).toBe(3.4);
  });

  test("removes the stored figures before a cards share card is built", () => {
    const overview = omitUnreliableComparisonMetricsFromOverview({
      generatedAt: "2026-12-04T00:00:00.000Z",
      competitions: [
        { slug: "national-league-north", name: "National League North", played: 80, cards: 0.14 },
        { slug: "national-league-south", name: "National League South", played: 80, cards: 0.13 },
        { slug: "eredivisie", name: "Eredivisie", played: 80, cards: 3.11 },
        { slug: "serie-a", name: "Serie A", played: 80, cards: 4.2 },
      ],
    });

    const card = buildLeagueRangeCard(overview.competitions, "cards", {
      generatedAt: overview.generatedAt,
    });

    const names = [...card.high, ...card.low].map((entry) => entry.name);
    expect(names).toEqual(["Serie A", "Eredivisie"]);
    expect(overview.competitions.find((row) => row.slug === "national-league-north").cards).toBeNull();
  });
});
