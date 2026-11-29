import { SITE_NAV_LINKS } from "./siteNavLinks";
import { STATIC_SITEMAP_ROUTES, lastmodForPath } from "./sitemapUrls";
import { getCoreStatLinks, STAT_PAGE_SEO } from "./statPageSeoConfig";

const RETIRED_MARKET_PATHS = [
  "/o25/",
  "/u25/",
  "/bttsteams/",
  "/btts-no-teams/",
];

const KEPT_HUBS = ["/bttsfixtures/", "/fixtureshigh/", "/highest-scoring-leagues/"];

describe("collapsed market hubs", () => {
  test("nav no longer links retired keyword-variant lists", () => {
    const paths = SITE_NAV_LINKS.map((link) => link.path);
    expect(paths).toEqual(expect.arrayContaining(KEPT_HUBS));
    for (const retired of RETIRED_MARKET_PATHS) {
      expect(paths).not.toContain(retired);
    }
  });

  test("sitemap no longer advertises retired keyword-variant lists", () => {
    const paths = STATIC_SITEMAP_ROUTES.map((route) => route.path);
    expect(paths).toEqual(expect.arrayContaining(KEPT_HUBS));
    for (const retired of RETIRED_MARKET_PATHS) {
      expect(paths).not.toContain(retired);
    }
  });

  test("related stat links only point at remaining hubs", () => {
    const hrefs = getCoreStatLinks().map((link) => link.href);
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/bttsfixtures/",
        "/fixtureshigh/",
        "/highest-scoring-leagues/",
        "/competitions/",
      ])
    );
    for (const retired of RETIRED_MARKET_PATHS) {
      expect(hrefs).not.toContain(retired);
    }
  });

  test("BTTS and Over 2.5 hubs stay free of FAQ blocks", () => {
    for (const key of ["bttsFixtures", "fixturesHigh"]) {
      expect(STAT_PAGE_SEO[key].faqItems ?? []).toHaveLength(0);
    }
  });

  test("the scoring cluster links the pillar and the goals hub to methodology and xG", () => {
    const required = [
      "/methodology/",
      "/articles/how-we-predict-a-game/",
      "/articles/non-penalty-xg-predictions/",
      "/articles/home-advantage-by-league-2026-27/",
      "/articles/soccer-stats-hub-backtest-autumn-2026/",
      "/competition/champions-league/",
    ];
    for (const key of ["highestScoringLeagues", "fixturesHigh"]) {
      const hrefs = STAT_PAGE_SEO[key].relatedLinks.map((link) => link.href);
      expect(hrefs).toEqual(expect.arrayContaining(required));
    }
    expect(
      STAT_PAGE_SEO.highestScoringLeagues.relatedLinks.map((link) => link.href)
    ).toEqual(
      expect.arrayContaining(["/fixtureshigh/", "/competitions/compare/"])
    );
    expect(STAT_PAGE_SEO.fixturesHigh.relatedLinks.map((link) => link.href)).toContain(
      "/highest-scoring-leagues/"
    );
    expect(STAT_PAGE_SEO.highestScoringLeagues.faqItems).toHaveLength(3);
  });

  test("lastmod is limited to dated articles", () => {
    expect(lastmodForPath("/articles/how-we-predict-a-game/")).toBe("2026-07-16");
    expect(lastmodForPath("/privacy/")).toBeNull();
    expect(lastmodForPath("/competition/premier-league/")).toBeNull();
    expect(lastmodForPath("/")).toBeNull();
  });
});
