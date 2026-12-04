import { render, screen, fireEvent, within } from "@testing-library/react";
import CompetitionsCompare from "./CompetitionsCompare";

jest.mock("./SiteHeader", () => ({ children }) => <div>{children}</div>);
jest.mock("./ShareableVisual", () => ({ children }) => <div>{children}</div>);

// The charts are client-only and covered by their own test.
jest.mock("next/dynamic", () => () => () => <div data-testid="charts" />);

const OVERVIEW = {
  generatedAt: "2026-08-30T05:30:00.000Z",
  minMatches: 10,
  lowSampleMatches: 30,
  competitions: [
    {
      slug: "high",
      name: "High Scoring",
      country: "Netherlands",
      played: 60,
      total: 306,
      avgGoals: 3.5,
      btts: 70,
      cards: 2.5,
    },
    {
      slug: "mid",
      name: "Mid Table",
      country: "England",
      played: 45,
      total: 380,
      avgGoals: 2.7,
      btts: 55,
      cards: 4.5,
    },
    {
      slug: "fresh",
      name: "Fresh Season",
      country: "Germany",
      played: 12,
      total: 306,
      avgGoals: 3.1,
      btts: 60,
      cards: null,
    },
  ],
};

function leagueOrder() {
  return screen
    .getAllByRole("rowheader")
    .map((cell) => cell.textContent.replace("small sample", "").trim());
}

describe("CompetitionsCompare", () => {
  test("renders every league sorted by goals average by default", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    expect(leagueOrder()).toEqual(["High Scoring", "Fresh Season", "Mid Table"]);
  });

  test("links each league to its competition page", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    expect(screen.getByRole("link", { name: "High Scoring" })).toHaveAttribute(
      "href",
      "/competition/high/"
    );
  });

  test("flags leagues under the low-sample threshold", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    expect(screen.getAllByText("small sample")).toHaveLength(1);
  });

  test("sorting by a column reorders the rows, then reverses on a second press", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    const cardsHeader = screen.getByRole("button", { name: /Cards/ });

    fireEvent.click(cardsHeader);
    // Highest first, and the league with no cards value sinks to the bottom.
    expect(leagueOrder()).toEqual(["Mid Table", "High Scoring", "Fresh Season"]);

    fireEvent.click(cardsHeader);
    expect(leagueOrder()).toEqual(["High Scoring", "Mid Table", "Fresh Season"]);
  });

  test("sorts text columns alphabetically", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    fireEvent.click(screen.getByRole("button", { name: /League/ }));

    expect(leagueOrder()).toEqual(["Fresh Season", "High Scoring", "Mid Table"]);
  });

  test("shows the refresh notice instead of an empty table when there is no data", () => {
    render(<CompetitionsCompare overview={null} />);

    expect(screen.getByText(/comparison data is refreshing/i)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("share card shows the goals range and leaves out the small sample", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    const card = screen.getByRole("article", { name: "Goals per game" });
    const names = within(card)
      .getAllByRole("listitem")
      .map((item) => item.textContent);

    expect(names[0]).toMatch(/High Scoring/);
    expect(names[0]).toMatch(/3\.50/);
    expect(names[1]).toMatch(/Mid Table/);
    expect(names[1]).toMatch(/2\.70/);
    expect(within(card).queryByText(/Fresh Season/)).not.toBeInTheDocument();
    expect(card).toHaveTextContent(
      "2 leagues with 30 or more matches. Data updated 30 August 2026."
    );
  });

  test("share card follows a stat column and keeps high as the larger number", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    fireEvent.click(screen.getByRole("button", { name: /Cards/ }));

    const card = screen.getByRole("article", { name: "Cards per game" });
    const names = within(card)
      .getAllByRole("listitem")
      .map((item) => item.textContent);

    expect(names[0]).toMatch(/Mid Table/);
    expect(names[0]).toMatch(/4\.50/);
    expect(names[1]).toMatch(/High Scoring/);
    expect(names[1]).toMatch(/2\.50/);

    fireEvent.click(screen.getByRole("button", { name: /Cards/ }));
    expect(screen.getByRole("article", { name: "Cards per game" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /League/ }));
    expect(screen.getByRole("article", { name: "Cards per game" })).toBeInTheDocument();
  });

  test("marks National League North and South cards as N/A and leaves them off the share card", () => {
    render(
      <CompetitionsCompare
        overview={{
          generatedAt: "2026-08-30T05:30:00.000Z",
          lowSampleMatches: 30,
          competitions: [
            {
              slug: "national-league-north",
              name: "National League North",
              country: "England",
              played: 80,
              avgGoals: 2.4,
              cards: 0.14,
            },
            {
              slug: "national-league-south",
              name: "National League South",
              country: "England",
              played: 80,
              avgGoals: 2.5,
              cards: 0.13,
            },
            {
              slug: "eredivisie",
              name: "Eredivisie",
              country: "Netherlands",
              played: 80,
              avgGoals: 3.2,
              cards: 3.11,
            },
            {
              slug: "serie-a",
              name: "Serie A",
              country: "Italy",
              played: 80,
              avgGoals: 2.6,
              cards: 4.2,
            },
          ],
        }}
      />
    );

    const north = screen.getByRole("rowheader", { name: "National League North" }).closest("tr");
    const south = screen.getByRole("rowheader", { name: "National League South" }).closest("tr");
    expect(north).toHaveTextContent("N/A");
    expect(north).not.toHaveTextContent("0.14");
    expect(south).toHaveTextContent("N/A");
    expect(south).not.toHaveTextContent("0.13");

    fireEvent.click(screen.getByRole("button", { name: /^Cards/ }));
    const card = screen.getByRole("article", { name: "Cards per game" });
    expect(within(card).queryByText(/National League North/)).not.toBeInTheDocument();
    expect(within(card).queryByText(/National League South/)).not.toBeInTheDocument();
    expect(within(card).getByText(/Serie A/)).toBeInTheDocument();
    expect(within(card).getByText(/Eredivisie/)).toBeInTheDocument();
  });

  test("share card explains when a stat has no range", () => {
    render(
      <CompetitionsCompare
        overview={{
          ...OVERVIEW,
          competitions: OVERVIEW.competitions.map((row) => ({ ...row, played: 8 })),
        }}
      />
    );

    expect(
      screen.getByText(/Goals per game needs at least two leagues/)
    ).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  test("states when the data was last rebuilt", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    expect(screen.getByText("Data updated 30 August 2026.")).toBeInTheDocument();
  });

  test("renders Journey content breaks between major sections", () => {
    render(<CompetitionsCompare overview={OVERVIEW} />);

    expect(
      screen.getByText(/Rank leagues by goals, BTTS, cards and more/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Full season averages for every metric in the table/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Jump to a single league page or our highest-scoring leagues/i)
    ).toBeInTheDocument();
  });
});
