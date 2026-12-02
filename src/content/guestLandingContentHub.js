/** Guest homepage promo hub bands. Copy is SSR HTML for crawlers and signed-out users. */
export const GUEST_LANDING_HUB_BANDS = [
  {
    id: "goal-markets",
    title: "Today's goal markets",
    emphasis: "primary",
    tiles: [
      {
        href: "/bttsfixtures/",
        title: "BTTS fixtures",
        hook:
          "Today's matches ranked by both-teams-to-score records and listed with odds.",
      },
      {
        href: "/fixtureshigh/",
        title: "Over 2.5 fixtures",
        hook:
          "Teams with high combined goal averages and today's Over 2.5 shortlist.",
      },
      {
        href: "/highest-scoring-leagues/",
        title: "Highest and lowest scoring leagues",
        hook:
          "League tables for Over 2.5 and Under 2.5 rates, updated each day.",
      },
    ],
  },
  {
    id: "leagues-form",
    title: "Leagues and form",
    emphasis: "default",
    tiles: [
      {
        href: "/strength-rankings/",
        title: "Strength rankings",
        hook:
          "Club ratings from the last six results, weighted by opponent strength.",
      },
      {
        href: "/market-reliability/",
        title: "Market reliability index",
        hook:
          "Favourite win rates and flat-stake ROI by league and team.",
      },
      {
        href: "/competitions/compare/",
        title: "Compare football leagues",
        hook:
          "Goals, BTTS, cards and corners ranked side by side across leagues.",
      },
      {
        href: "/competitions/",
        title: "Competitions",
        hook:
          "League stats and team tables for the competitions we cover.",
      },
      {
        href: "/fixtures/",
        title: "Upcoming fixtures",
        hook: "Fixtures for upcoming dates beyond today's board.",
      },
    ],
  },
  {
    id: "editorial",
    title: "Editorial and community",
    emphasis: "default",
    tiles: [
      {
        href: "/articles/",
        title: "Articles",
        hook: "Backtests, league notes and published prediction research.",
      },
      {
        href: "/premier-league-2026-27/",
        title: "Premier League 2026/27 preview",
        hook: "Predicted table, odds and club guides for all 20 teams.",
      },
      {
        href: "/prediction-league/",
        title: "Prediction league",
        hook: "Monthly standings by tipster profit and ROI.",
      },
    ],
  },
  {
    id: "transparency",
    title: "Transparency",
    emphasis: "default",
    tiles: [
      {
        href: "/methodology/",
        title: "Football prediction methodology",
        hook:
          "How form and expected goals build the score grid and market probabilities.",
      },
      {
        href: "/faq/",
        title: "FAQ",
        hook:
          "Premium plans, free limits and how the model compares to bookmaker odds.",
      },
      {
        href: "/about/",
        title: "About Soccer Stats Hub",
        hook:
          "Pre-match stats across about 50 leagues. No bookmaker affiliate links.",
      },
    ],
  },
];