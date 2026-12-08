import { render, screen, within } from "@testing-library/react";
import HighestScoringLeagues from "./HighestScoringLeagues";
import BTTSFixtures from "./BTTSFixtures";
import { buildBttsLeagueRows, buildScoringLeagueTables } from "../seo/leagueHubData";

jest.mock("./SiteHeader", () => ({ children }) => <div>{children}</div>);
jest.mock("./StatsFooterAd", () => () => null);
jest.mock("./StatsInContentAd", () => () => null);
jest.mock("./PageMeta", () => () => null);
jest.mock("../logic/getStatsInsights", () => ({
  getBTTSFixtures: jest.fn(() => Promise.resolve([])),
  getBTTSTeams: jest.fn(() => Promise.resolve([])),
}));
jest.mock("../seo/statHubFixtureLinks", () => ({
  withCoveredFixtureLinks: jest.fn((rows) => Promise.resolve(rows)),
}));

const OVERVIEW = {
  generatedAt: "2026-12-08T05:30:22.618Z",
  competitions: [
    { slug: "eredivisie", name: "Eredivisie", country: "Netherlands", division: 1, played: 134, avgGoals: 3.75, btts: 69, over25: 71, under25: 28, goalsFirstHalf: 1.66, goalsSecondHalf: 2.1 },
    { slug: "champions-league", name: "Champions League", country: "Europe", division: -1, played: 180, avgGoals: 3.34, btts: 56, over25: 62, under25: 38 },
    { slug: "bundesliga", name: "Bundesliga", country: "Germany", division: 1, played: 108, avgGoals: 3.43, btts: 59, over25: 69, under25: 31, goalsFirstHalf: 1.41, goalsSecondHalf: 2.01 },
    { slug: "premier-league", name: "Premier League", country: "England", division: 1, played: 140, avgGoals: 2.75, btts: 51, over25: 49, under25: 51, goalsFirstHalf: 1.21, goalsSecondHalf: 1.54 },
    { slug: "scottish-championship", name: "Scottish Championship", country: "Scotland", division: 2, played: 83, avgGoals: 2.33, btts: 42, over25: 36, under25: 64, goalsFirstHalf: 1.17, goalsSecondHalf: 1.16 },
  ],
};

function tableRows(label) {
  return within(screen.getByRole("table", { name: label }))
    .getAllByRole("row")
    .slice(1);
}

describe("HighestScoringLeagues", () => {
  test("renders both goal tables, the second-half table and league links", () => {
    render(
      <HighestScoringLeagues
        {...buildScoringLeagueTables(OVERVIEW)}
        dataAsOf="2026-12-08"
      />
    );

    expect(tableRows("Highest scoring leagues table")).toHaveLength(2);
    expect(tableRows("Lowest scoring leagues table")).toHaveLength(2);
    expect(tableRows("Second-half goals by league table")[0]).toHaveTextContent("Eredivisie");
    const over25Rows = tableRows("Over 2.5 goals by league table");
    expect(over25Rows).toHaveLength(4);
    expect(over25Rows[1]).toHaveTextContent("Bundesliga");
    expect(over25Rows[1]).toHaveTextContent("69%");
    expect(
      screen.getByRole("heading", { name: "Leagues with the highest Over 2.5 rate" })
    ).toBeInTheDocument();
    const leagueRows = [
      ...tableRows("Highest scoring leagues table"),
      ...tableRows("Lowest scoring leagues table"),
    ];
    expect(leagueRows.some((row) => row.textContent.includes("Champions League"))).toBe(false);
    expect(
      screen.getAllByRole("link", { name: /Premier League/ })[0]
    ).toHaveAttribute("href", "/competition/premier-league/");
    expect(
      screen.getByText(/They also have the highest BTTS rate \(69%\) and the most second-half goals \(2.10 a match\)/)
    ).toBeInTheDocument();
    expect(screen.getByText(/covering 4 domestic leagues/)).toBeInTheDocument();
  });

  test("leaves the second-half table out until the split exists", () => {
    const withoutSplit = {
      ...OVERVIEW,
      competitions: OVERVIEW.competitions.map(({ goalsFirstHalf, goalsSecondHalf, ...row }) => row),
    };
    render(<HighestScoringLeagues {...buildScoringLeagueTables(withoutSplit)} />);

    expect(screen.queryByRole("table", { name: "Second-half goals by league table" })).toBeNull();
  });
});

describe("BTTSFixtures league table", () => {
  test("ranks the domestic leagues by BTTS rate", () => {
    render(
      <BTTSFixtures
        initialRows={[]}
        initialTeamRows={[]}
        initialNoTeamRows={[]}
        leagueRows={buildBttsLeagueRows(OVERVIEW)}
      />
    );

    const rows = tableRows("BTTS by league table");
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent("Eredivisie");
    expect(rows[3]).toHaveTextContent("Scottish Championship");
  });
});
