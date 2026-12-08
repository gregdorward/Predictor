const RELATED_CORE_STATS = [
  { label: "BTTS fixtures", href: "/bttsfixtures/" },
  { label: "Over 2.5 fixtures", href: "/fixtureshigh/" },
  { label: "Highest and lowest scoring leagues", href: "/highest-scoring-leagues/" },
  { label: "Competitions", href: "/competitions/" },
];

const HUB_LINKS = {
  btts: { label: "BTTS fixtures", href: "/bttsfixtures/" },
  goals: { label: "Over 2.5 fixtures", href: "/fixtureshigh/" },
  leagues: { label: "Highest and lowest scoring leagues", href: "/highest-scoring-leagues/" },
  competitions: { label: "Competitions", href: "/competitions/" },
  fixtures: { label: "Upcoming fixtures", href: "/fixtures/" },
  methodology: { label: "Methodology", href: "/methodology/" },
};

const SCORING_CLUSTER_LINKS = [
  HUB_LINKS.methodology,
  { label: "How we predict a game", href: "/articles/how-we-predict-a-game/" },
  { label: "Non-penalty xG", href: "/articles/non-penalty-xg-predictions/" },
  {
    label: "Home advantage by league",
    href: "/articles/home-advantage-by-league-2026-27/",
  },
  {
    label: "Autumn 2026 backtest",
    href: "/articles/soccer-stats-hub-backtest-autumn-2026/",
  },
  { label: "Champions League", href: "/competition/champions-league/" },
];

export const STAT_PAGE_SEO = {
  u25: {
    canonicalPath: "/u25/",
    intro:
      "Use this Under 2.5 goals table to compare low-scoring football leagues by average goals per match and Under 2.5 rate. It is designed for users researching defensive competitions, slower scoring environments and leagues where low-goal match profiles are common.",
    relatedLinks: [HUB_LINKS.leagues, HUB_LINKS.goals, HUB_LINKS.competitions],
    faqItems: [
      {
        question: "What makes a league low scoring?",
        answer:
          "A low-scoring league has a lower average goals per match and a higher share of matches finishing under 2.5 goals compared with other competitions.",
      },
      {
        question: "How should I use Under 2.5 league stats?",
        answer:
          "Start with league tendencies, then check the individual teams, fixture context, recent form and prices before making any betting decision.",
      },
      {
        question: "How often are these league stats updated?",
        answer:
          "The table refreshes as the underlying football data updates, so the rankings can change as more fixtures are completed.",
      },
    ],
  },
  bttsTeams: {
    canonicalPath: "/bttsteams/",
    intro:
      "This page highlights teams with strong Both Teams To Score records, combining season BTTS percentages with recent fixture context so you can quickly find sides involved in open matches.",
    relatedLinks: [HUB_LINKS.btts, HUB_LINKS.goals, HUB_LINKS.leagues],
    faqItems: [
      {
        question: "What does BTTS mean?",
        answer:
          "BTTS means Both Teams To Score. A BTTS result occurs when each team scores at least once in the match.",
      },
      {
        question: "Why rank teams by BTTS percentage?",
        answer:
          "Team-level BTTS rates help identify sides that regularly score and concede, which can be useful before checking today’s fixtures.",
      },
      {
        question: "Are BTTS team stats enough on their own?",
        answer:
          "No. They are a starting point. Match odds, injuries, home/away splits and recent form should also be reviewed.",
      },
    ],
  },
  bttsFixtures: {
    canonicalPath: "/bttsfixtures/",
    intro:
      "This BTTS hub ranks leagues and the teams with the strongest and weakest Both Teams To Score records, then lists today’s fixtures with scoring averages and BTTS odds. Use the league and team tables for season context and the fixture table for today’s shortlist.",
    relatedLinks: [
      HUB_LINKS.goals,
      HUB_LINKS.leagues,
      HUB_LINKS.fixtures,
      HUB_LINKS.methodology,
    ],
  },
  o25: {
    canonicalPath: "/o25/",
    intro:
      "This Over 2.5 teams table ranks high-scoring sides by average goals and Over 2.5 rate, helping you find teams that are often involved in goal-heavy matches.",
    relatedLinks: [HUB_LINKS.leagues, HUB_LINKS.goals, HUB_LINKS.btts],
    faqItems: [
      {
        question: "What does Over 2.5 mean?",
        answer:
          "Over 2.5 means a match has three or more total goals. A 2-1, 3-0 or 2-2 scoreline would all be Over 2.5.",
      },
      {
        question: "Why rank teams instead of matches?",
        answer:
          "Team rankings reveal recurring goal trends before you narrow the research down to a specific fixture.",
      },
      {
        question: "Can a high Over 2.5 team still play a low-scoring match?",
        answer:
          "Yes. These are trend indicators, not guarantees. Opponent strength, venue, team news and odds still matter.",
      },
    ],
  },
  fixturesHigh: {
    canonicalPath: "/fixtureshigh/",
    intro:
      "This goals hub ranks teams with the highest average goals and Over 2.5 rates, then lists today’s fixtures with the strongest combined scoring averages. Use the team table for season context and the fixture table for today’s Over 2.5 shortlist.",
    relatedLinks: [
      HUB_LINKS.leagues,
      HUB_LINKS.btts,
      HUB_LINKS.fixtures,
      ...SCORING_CLUSTER_LINKS,
    ],
  },
  highestScoringLeagues: {
    canonicalPath: "/highest-scoring-leagues/",
    intro:
      "Compare the highest-scoring and lowest-scoring football leagues in 2026/27 by goals per match. Highest scoring means the most goals per match this season. Lowest scoring means the fewest. The first table orders leagues from the most goals per match and shows the Over 2.5 and BTTS rates. The second table orders them from the fewest goals per match and shows the Under 2.5 and BTTS rates.",
    relatedLinks: [
      HUB_LINKS.goals,
      { label: "Compare competitions", href: "/competitions/compare/" },
      ...SCORING_CLUSTER_LINKS,
      HUB_LINKS.btts,
      HUB_LINKS.competitions,
    ],
    faqItems: [
      {
        question: "What does highest scoring mean on this page?",
        answer:
          "Highest scoring means the most goals per match in the current season. A league with 3.2 goals per match ranks above a league with 2.4. The Over 2.5 percentage does not change that order.",
      },
      {
        question: "Which leagues have the most Over 2.5 goals matches?",
        answer:
          "The Over 2.5 table ranks the ten leagues we cover with the highest share of matches that finish with three or more goals. That order can differ from goals per match, because a few very high-scoring games lift a league's average without adding to its Over 2.5 count.",
      },
      {
        question: "What does lowest scoring mean?",
        answer:
          "Lowest scoring means the fewest goals per match in the same season. The second table lists those leagues and the share of matches under 2.5 goals.",
      },
      {
        question: "Which leagues are included?",
        answer:
          "Every domestic league we cover, down to the sixth tier, once it has at least 10 completed matches this season. Leagues whose season has finished keep their full-season figures until the new season starts. Each league appears once across the highest and lowest tables. Continental competitions such as the Champions League are on the league comparison page only.",
      },
      {
        question: "How are second-half goals counted?",
        answer:
          "Second-half goals are every goal from the 46th minute to the final whistle, including added time, divided by the matches played. First-half added time counts towards the first half.",
      },
      {
        question: "When is the table date set?",
        answer:
          "The tables are rebuilt once a day and the page shows the date of the latest build. The order changes as more matches in a league are completed.",
      },
    ],
  },
  bttsNoTeams: {
    canonicalPath: "/btts-no-teams/",
    intro:
      "Find teams with lower Both Teams To Score rates, useful for BTTS No, clean sheet and low-scoring match research. Teams are filtered for a meaningful sample of completed matches.",
    relatedLinks: [HUB_LINKS.btts, HUB_LINKS.leagues, HUB_LINKS.competitions],
    faqItems: [
      {
        question: "What is BTTS No?",
        answer:
          "BTTS No means at least one team fails to score. Scores such as 1-0, 0-0 and 2-0 are BTTS No results.",
      },
      {
        question: "Why look for low BTTS teams?",
        answer:
          "Low BTTS teams can point towards stronger defensive profiles, weaker attacks or matchups that may suit clean sheet and under-goals research.",
      },
      {
        question: "Why require a minimum number of matches?",
        answer:
          "Small samples can be misleading, so the page filters out teams without enough completed matches.",
      },
    ],
  },
};

export function getCoreStatLinks(excludeHref) {
  return RELATED_CORE_STATS.filter((link) => link.href !== excludeHref);
}

export function formatGoalsPerMatch(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(2) : null;
}

function formatHubRate(value) {
  if (value == null || Number.isNaN(Number(value))) return null;
  return `${Number(value)}%`;
}

function topRow(rows, field) {
  return (rows || [])
    .filter((row) => row && row[field] != null && !Number.isNaN(Number(row[field])))
    .sort((a, b) => Number(b[field]) - Number(a[field]))[0] || null;
}

function bottomRow(rows, field) {
  return (rows || [])
    .filter((row) => row && row[field] != null && !Number.isNaN(Number(row[field])))
    .sort((a, b) => Number(a[field]) - Number(b[field]))[0] || null;
}

function buildBttsLeagueSentence(leagueRows) {
  const high = topRow(leagueRows, "bttsPercentage");
  const low = bottomRow(leagueRows, "bttsPercentage");
  const highRate = formatHubRate(high?.bttsPercentage);
  if (!high?.league || !highRate) return "";
  const lowRate = formatHubRate(low?.bttsPercentage);
  const lowClause =
    low?.league && lowRate && low.league !== high.league
      ? `, and ${low.league} the lowest at ${lowRate}`
      : "";
  return ` Of the leagues we cover, ${high.league} have the highest BTTS rate at ${highRate}${lowClause}.`;
}

export function buildBttsFixturesIntro(teamRows = [], leagueRows = []) {
  const fallback = STAT_PAGE_SEO.bttsFixtures.intro;
  const leagueSentence = buildBttsLeagueSentence(leagueRows);
  const leader = topRow(teamRows, "bttsPercentage");
  const rate = formatHubRate(leader?.bttsPercentage);
  if (!leader?.name || !rate) return `${fallback}${leagueSentence}`;
  const played =
    leader.played != null ? ` from ${leader.played} matches` : "";
  return `${leader.name} lead the Both Teams To Score table at ${rate}${played}.${leagueSentence} The tables rank the strongest and weakest BTTS records, and the fixture table lists today's shortlist with scoring averages and odds.`;
}

export function buildFixturesHighIntro(teamRows = []) {
  const fallback = STAT_PAGE_SEO.fixturesHigh.intro;
  const leader = topRow(teamRows, "averageGoals");
  if (!leader?.team || leader.averageGoals == null) return fallback;
  const rate = formatHubRate(leader.over25Percentage);
  const rateClause = rate ? `, with an Over 2.5 rate of ${rate}` : "";
  return `${leader.team} average ${leader.averageGoals} goals a match${rateClause}. The team table ranks season scoring rates, and the fixture table lists today's Over 2.5 shortlist.`;
}

function highestLabel(rows, field, leader) {
  const ties = (rows || []).filter(
    (row) => row && row[field] != null && Number(row[field]) === Number(leader[field])
  );
  return ties.length > 1 ? "joint-highest" : "highest";
}

function joinClaims(texts) {
  if (texts.length < 2) return texts.join("");
  return `${texts.slice(0, -1).join(", ")} and ${texts[texts.length - 1]}`;
}

/** Takes every covered league, not one table, so it can name both ends of the list. */
export function buildHighestScoringLeaguesIntro(leagueRows = []) {
  const fallback = STAT_PAGE_SEO.highestScoringLeagues.intro;
  const leader = topRow(leagueRows, "averageGoals");
  const leaderGoals = formatGoalsPerMatch(leader?.averageGoals);
  if (!leader?.league || !leaderGoals) return fallback;

  const over25 = topRow(leagueRows, "over25Percentage");
  const over25Rate = formatHubRate(over25?.over25Percentage);
  const leadsOver25 = over25?.league === leader.league;
  const rate = formatHubRate(leader.over25Percentage);
  let rateClause = "";
  if (rate) {
    rateClause = leadsOver25
      ? `, and have the ${highestLabel(leagueRows, "over25Percentage", over25)} Over 2.5 rate at ${rate}`
      : `, with an Over 2.5 rate of ${rate}`;
  }
  const sentences = [
    `${leader.league} are the highest-scoring league we cover at ${leaderGoals} goals a match${rateClause}.`,
  ];

  const claims = [];
  if (over25?.league && over25Rate && !leadsOver25) {
    claims.push({
      league: over25.league,
      text: `the ${highestLabel(leagueRows, "over25Percentage", over25)} Over 2.5 rate (${over25Rate})`,
    });
  }
  const btts = topRow(leagueRows, "bttsPercentage");
  const bttsRate = formatHubRate(btts?.bttsPercentage);
  if (btts?.league && bttsRate) {
    claims.push({
      league: btts.league,
      text: `the ${highestLabel(leagueRows, "bttsPercentage", btts)} BTTS rate (${bttsRate})`,
    });
  }
  const secondHalf = topRow(leagueRows, "goalsSecondHalf");
  const secondHalfGoals = formatGoalsPerMatch(secondHalf?.goalsSecondHalf);
  if (secondHalf?.league && secondHalfGoals) {
    claims.push({
      league: secondHalf.league,
      text: `the most second-half goals (${secondHalfGoals} a match)`,
    });
  }

  const leaderClaims = claims.filter((claim) => claim.league === leader.league);
  if (leaderClaims.length) {
    sentences.push(
      `They also have ${joinClaims(leaderClaims.map((claim) => claim.text))}.`
    );
  }

  const lowest = bottomRow(leagueRows, "averageGoals");
  const lowestGoals = formatGoalsPerMatch(lowest?.averageGoals);
  if (lowest?.league && lowestGoals && lowest.league !== leader.league) {
    sentences.push(`${lowest.league} are the lowest at ${lowestGoals}.`);
  }

  const otherLeagues = [
    ...new Set(
      claims
        .map((claim) => claim.league)
        .filter((league) => league !== leader.league)
    ),
  ];
  for (const league of otherLeagues) {
    const texts = claims
      .filter((claim) => claim.league === league)
      .map((claim) => claim.text);
    sentences.push(`${league} have ${joinClaims(texts)}.`);
  }

  return sentences.join(" ");
}

export function buildHomepageTodayLinks({
  bttsTeams = [],
  o25Teams = [],
  leagues = [],
} = {}) {
  const btts = topRow(bttsTeams, "bttsPercentage");
  const goals = topRow(o25Teams, "averageGoals");
  const league = topRow(leagues, "averageGoals");

  return [
    {
      href: "/bttsfixtures/",
      label: "BTTS fixtures",
      detail:
        btts?.name && btts.bttsPercentage != null
          ? `${btts.name} ${formatHubRate(btts.bttsPercentage)}`
          : null,
    },
    {
      href: "/fixtureshigh/",
      label: "Over 2.5 fixtures",
      detail:
        goals?.team && goals.averageGoals != null
          ? `${goals.team} ${goals.averageGoals} goals`
          : null,
    },
    {
      href: "/highest-scoring-leagues/",
      label: "Highest and lowest scoring leagues",
      detail:
        league?.league && league.averageGoals != null
          ? `${league.league} ${league.averageGoals}`
          : null,
    },
  ];
}
