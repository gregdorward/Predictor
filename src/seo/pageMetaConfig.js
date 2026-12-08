export const SITE_URL = "https://www.soccerstatshub.com";
export const OG_IMAGE = `${SITE_URL}/images/social-share-card.jpg`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const SITE_NAME = "Soccer Stats Hub";

export function buildFixtureOgImageUrl(matchId) {
  return `${SITE_URL}/api/og/fixture/${encodeURIComponent(String(matchId))}/`;
}

export function buildPremierLeague202627OgImageUrl() {
  return `${SITE_URL}/api/og/premier-league-2026-27/`;
}

export function buildCompetitionOgImageUrl(slugOrId) {
  return `${SITE_URL}/api/og/competition/${encodeURIComponent(String(slugOrId))}/`;
}

export function buildMarketReliabilityOgImageUrl() {
  return `${SITE_URL}/api/og/market-reliability/`;
}

export function buildCompetitionsCompareOgImageUrl() {
  return `${SITE_URL}/api/og/competitions-compare/`;
}

export const DEFAULT_TITLE =
  "Soccer Stats Hub | BTTS, Under 2.5, xG & Football Predictions";
export const DEFAULT_DESCRIPTION =
  "Football stats, BTTS, Under 2.5, xG, form and prediction tools. Explore low-scoring leagues, match previews and stats-driven football insights.";

export const DATASET_LICENSE_URL = `${SITE_URL}/terms/`;

export const PAGE_META = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  "/highest-scoring-leagues": {
    title: "Highest Scoring Football Leagues 2026/27: Over 2.5 & BTTS",
    description:
      "Highest- and lowest-scoring football leagues in 2026/27 ranked by goals per match and Over 2.5 rate, with Under 2.5, BTTS and second-half goals.",
  },
  "/fixtureshigh": {
    title: "Over 2.5 Goals Fixtures Today | High Scoring Match Stats",
    description:
      "Highest-scoring teams and today's Over 2.5 fixtures, with average goals, Over 2.5 rates and goal-market odds for stats-led match research.",
  },
  "/bttsfixtures": {
    title: "BTTS Fixtures Today | Both Teams To Score Match Stats",
    description:
      "Teams with the strongest and weakest BTTS records, plus today's Both Teams To Score fixtures, scoring averages and odds.",
  },
  "/competitions/compare": {
    title: "Compare Football Leagues | Goals, BTTS & Cards by League",
    description:
      "Compare goals per game, BTTS, Over 2.5, cards, corners and home advantage across the football leagues we cover, ranked side by side and updated daily.",
  },
  "/market-reliability": {
    title: "Market Reliability Index | Favourite & Underdog League Stats",
    description:
      "Favourite win, upset and draw rates by league and team, with flat-stake ROI on favourites and underdogs. Updated daily from finished matches in leagues Soccer Stats Hub covers.",
  },
  "/strength-rankings": {
    title: "Strength Rankings | Last Six, Weighted by Opponent",
    description:
      "Club strength ratings from the last six results, weighted by opponent strength. Compare domestic leagues by country or one worldwide list. Updated daily.",
  },
  "/prediction-league": {
    title: "Prediction League | Monthly tipster profit and ROI",
    description:
      "Current-month Prediction League standings by tipster profit and ROI, plus popular pending picks from open slips.",
  },
  "/articles": {
    title: "Football Articles & Analysis | Soccer Stats Hub",
    description:
      "In-depth football articles from Soccer Stats Hub: backtests, methodology notes, league analysis and transparent prediction research.",
  },
  "/premier-league-2026-27": {
    title: "Premier League 2026/27 Preview | Soccer Stats Hub",
    description:
      "Arsenal lead the title odds, nine clubs have new managers and the race looks open. Predicted table, odds, transfers and guides for all 20 clubs.",
  },
  "/about": {
    title: "About Soccer Stats Hub | Football Stats & Predictions",
    description:
      "About Soccer Stats Hub: pre-match football stats, a published prediction model, about 50 competitions, no bookmaker affiliates.",
  },
  "/methodology": {
    title: "Football Prediction Methodology | Soccer Stats Hub",
    description:
      "How Soccer Stats Hub builds lambdas from form and xG, runs a Dixon-Coles Poisson score grid, and reads 1X2, BTTS, and Over 2.5 probabilities.",
  },
  "/faq": {
    title: "FAQ | Predictions, BTTS & Premium | Soccer Stats Hub",
    description:
      "Answers on transparent predictions, BTTS and Over 2.5 research, model vs bookmaker odds, Premium pricing and competition coverage on Soccer Stats Hub.",
  },
  "/privacy": {
    title: "Privacy Policy | Soccer Stats Hub",
    description:
      "How Soccer Stats Hub collects, uses and protects your personal information, including account, payment and usage data.",
  },
  "/terms": {
    title: "Terms and Conditions | Soccer Stats Hub",
    description:
      "Soccer Stats Hub subscription terms, refunds, cancellations, promotions and legal restrictions.",
  },
  "/fixture": {
    title: "Match preview | Soccer Stats Hub",
    description:
      "Pre-match stats and predictions: form, head-to-head, xG, BTTS and Over/Under markets.",
    noIndex: true,
    follow: true,
  },
  "/reset": {
    title: "Reset Password | Soccer Stats Hub",
    description:
      "Request a password reset email for your Soccer Stats Hub account and regain access to football stats, predictions and premium features.",
    noIndex: true,
  },
  "/cancelsubscription": {
    title: "Cancel Subscription | Soccer Stats Hub",
    description: "Manage or cancel your Soccer Stats Hub subscription.",
    noIndex: true,
  },
  "/success": {
    title: "Subscription Confirmed | Soccer Stats Hub",
    description: "Your Soccer Stats Hub premium subscription is active. Return to the app for full stats and predictions.",
    noIndex: true,
  },
  "/cancel": {
    title: "Checkout Cancelled | Soccer Stats Hub",
    description: "Your Soccer Stats Hub checkout was cancelled. Return to the homepage to continue browsing football stats and tips.",
    noIndex: true,
  },
};

export function normalizePathname(pathname) {
  const stripped = pathname.replace(/\/+$/, "");
  return stripped === "" ? "/" : stripped;
}

export function getCanonicalPathFromAsPath(asPath) {
  const withoutQuery = String(asPath || "/").split("?")[0].split("#")[0];
  return normalizePathname(withoutQuery);
}

export function getCanonicalUrl(pathOrAsPath) {
  const path = normalizePathname(pathOrAsPath);
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}/`;
}

export function getPageMeta(pathname) {
  const path = normalizePathname(pathname);
  return PAGE_META[path] || { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION };
}

/** Robots content for noindex pages. Account flows stay nofollow; fixtures use follow. */
export function buildRobotsContent({ noIndex = false, follow = false } = {}) {
  if (!noIndex) return null;
  return follow ? "noindex, follow" : "noindex, nofollow";
}
