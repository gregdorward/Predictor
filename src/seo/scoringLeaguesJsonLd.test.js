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
    expect(dataset.description).not.toContain("second-half");
    expect(dataset.description).not.toContain("highest Over 2.5 rate");
    expect(dataset.variableMeasured).toEqual([
      "Goals per match",
      "Over 2.5 goals",
      "Under 2.5 goals",
      "Both teams to score",
    ]);
    expect(dataset.url).toBe("https://www.soccerstatshub.com/highest-scoring-leagues/");
  });

  test("describes the Over 2.5 and second-half tables when they exist", () => {
    const data = buildHighestScoringLeaguesJsonLd({
      highCount: 17,
      lowCount: 17,
      over25Count: 10,
      secondHalfCount: 10,
    });
    const dataset = data["@graph"].find((node) => node["@type"] === "Dataset");

    expect(dataset.description).toContain("10 leagues with the highest Over 2.5 rate");
    expect(dataset.description).toContain("10 leagues with the most second-half goals");
    expect(dataset.variableMeasured).toContain("Second-half goals per match");
  });
});
