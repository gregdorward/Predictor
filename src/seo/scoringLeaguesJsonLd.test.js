import { buildHighestScoringLeaguesJsonLd } from "./scoringLeaguesJsonLd";

describe("highest scoring leagues dataset", () => {
  test("dates the goals-per-match tables and names both ends of the list", () => {
    const data = buildHighestScoringLeaguesJsonLd({
      highCount: 12,
      lowCount: 8,
      dataAsOf: "2026-11-29",
    });
    const dataset = data["@graph"].find((node) => node["@type"] === "Dataset");

    expect(dataset.dateModified).toBe("2026-11-29");
    expect(dataset.description).toContain("12 higher-scoring leagues");
    expect(dataset.description).toContain("most goals per match");
    expect(dataset.description).toContain("fewest goals per match");
    expect(dataset.variableMeasured).toEqual([
      "Goals per match",
      "Over 2.5 goals",
      "Under 2.5 goals",
    ]);
    expect(dataset.url).toBe("https://www.soccerstatshub.com/highest-scoring-leagues/");
  });
});
