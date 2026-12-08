import { Fragment } from "react";
import SiteHeader from "./SiteHeader";
import StatsFooterAd from "./StatsFooterAd";
import DataCitation from "./DataCitation";
import PageMeta from "./PageMeta";
import StatHubLayout, {
  EmptyHubRow,
  HubFixtureLink,
  StatHubHeadLabel,
} from "./StatHubLayout";
import {
  BodyCell,
  HeadCell,
  SubpageTable,
} from "./SubpageDataTable";
import {
  STAT_PAGE_SEO,
  buildHighestScoringLeaguesIntro,
  formatGoalsPerMatch,
} from "../seo/statPageSeoConfig";

const TABLE_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatLeagueTableDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const month = TABLE_MONTHS[Number(match[2]) - 1];
  if (!month) return null;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

function formatRate(value) {
  return value === null || value === undefined ? "-" : `${value}%`;
}

function LeagueNameCell({ league }) {
  return (
    <BodyCell align="left" className="StatHub-name">
      <HubFixtureLink href={league.slug ? `/competition/${league.slug}/` : null}>
        <span className="StatHub-linkMatch">{league.league}</span>
        <span className="StatHub-meta">{league.leagueCountry}</span>
      </HubFixtureLink>
    </BodyCell>
  );
}

function ScoringTable({ id, title, ariaLabel, rows, lineKey, lineLabel, lineShort, emptyText }) {
  return (
    <section className="StatHub-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <SubpageTable
        className="StatHub-table--leagues StatHub-table--leagueRates"
        aria-label={ariaLabel}
      >
        <thead>
          <tr>
            <HeadCell align="left">League</HeadCell>
            <HeadCell className="SubpageCol--country">Country</HeadCell>
            <HeadCell className="StatHub-col--rate">
              <StatHubHeadLabel short="BTTS">BTTS %</StatHubHeadLabel>
            </HeadCell>
            <HeadCell className="StatHub-col--rate">
              <StatHubHeadLabel short={lineShort}>{lineLabel}</StatHubHeadLabel>
            </HeadCell>
            <HeadCell className="StatHub-col--goals">
              <StatHubHeadLabel short="Avg G">Avg goals</StatHubHeadLabel>
            </HeadCell>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((league) => (
              <tr key={league.slug}>
                <LeagueNameCell league={league} />
                <BodyCell className="SubpageCol--country">{league.leagueCountry}</BodyCell>
                <BodyCell className="StatHub-col--rate">
                  <span className="StatHub-quietNum">{formatRate(league.bttsPercentage)}</span>
                </BodyCell>
                <BodyCell className="StatHub-col--rate">
                  <span className="StatHub-quietNum">{formatRate(league[lineKey])}</span>
                </BodyCell>
                <BodyCell className="StatHub-col--goals">
                  <span className="StatHub-fig">{formatGoalsPerMatch(league.averageGoals)}</span>
                </BodyCell>
              </tr>
            ))
          ) : (
            <EmptyHubRow colSpan={5}>{emptyText}</EmptyHubRow>
          )}
        </tbody>
      </SubpageTable>
    </section>
  );
}

function Over25Table({ rows }) {
  return (
    <section className="StatHub-section" aria-labelledby="over-25-leagues">
      <h2 id="over-25-leagues">Leagues with the highest Over 2.5 rate</h2>
      <SubpageTable className="StatHub-table--leagues" aria-label="Over 2.5 goals by league table">
        <thead>
          <tr>
            <HeadCell align="left">League</HeadCell>
            <HeadCell className="SubpageCol--country">Country</HeadCell>
            <HeadCell className="SubpageCol--played">Played</HeadCell>
            <HeadCell className="StatHub-col--rate">
              <StatHubHeadLabel short="Avg G">Avg goals</StatHubHeadLabel>
            </HeadCell>
            <HeadCell className="StatHub-col--goals">
              <StatHubHeadLabel short="O2.5%">Over 2.5%</StatHubHeadLabel>
            </HeadCell>
          </tr>
        </thead>
        <tbody>
          {rows.map((league) => (
            <tr key={league.slug}>
              <BodyCell align="left" className="StatHub-name">
                <HubFixtureLink href={league.slug ? `/competition/${league.slug}/` : null}>
                  <span className="StatHub-linkMatch">{league.league}</span>
                  <span className="StatHub-meta">
                    {league.leagueCountry}
                    {league.played != null ? ` · ${league.played} played` : ""}
                  </span>
                </HubFixtureLink>
              </BodyCell>
              <BodyCell className="SubpageCol--country">{league.leagueCountry}</BodyCell>
              <BodyCell className="SubpageCol--played">{league.played}</BodyCell>
              <BodyCell className="StatHub-col--rate">
                <span className="StatHub-quietNum">{formatGoalsPerMatch(league.averageGoals)}</span>
              </BodyCell>
              <BodyCell className="StatHub-col--goals">
                <span className="StatHub-fig">{formatRate(league.over25Percentage)}</span>
              </BodyCell>
            </tr>
          ))}
        </tbody>
      </SubpageTable>
    </section>
  );
}

function SecondHalfTable({ rows }) {
  return (
    <section className="StatHub-section" aria-labelledby="second-half-goals">
      <h2 id="second-half-goals">Leagues with the most second-half goals</h2>
      <SubpageTable className="StatHub-table--leagues" aria-label="Second-half goals by league table">
        <thead>
          <tr>
            <HeadCell align="left">League</HeadCell>
            <HeadCell className="SubpageCol--country">Country</HeadCell>
            <HeadCell className="StatHub-col--rate">
              <StatHubHeadLabel short="1st half">First half</StatHubHeadLabel>
            </HeadCell>
            <HeadCell className="StatHub-col--goals">
              <StatHubHeadLabel short="2nd half">Second half</StatHubHeadLabel>
            </HeadCell>
          </tr>
        </thead>
        <tbody>
          {rows.map((league) => (
            <tr key={league.slug}>
              <LeagueNameCell league={league} />
              <BodyCell className="SubpageCol--country">{league.leagueCountry}</BodyCell>
              <BodyCell className="StatHub-col--rate">
                <span className="StatHub-quietNum">{formatGoalsPerMatch(league.goalsFirstHalf)}</span>
              </BodyCell>
              <BodyCell className="StatHub-col--goals">
                <span className="StatHub-fig">{formatGoalsPerMatch(league.goalsSecondHalf)}</span>
              </BodyCell>
            </tr>
          ))}
        </tbody>
      </SubpageTable>
    </section>
  );
}

export default function HighestScoringLeagues({
  highest = [],
  lowest = [],
  over25 = [],
  secondHalf = [],
  dataAsOf = null,
  noIndex = false,
}) {
  const tableDate = formatLeagueTableDate(dataAsOf);
  const leagueCount = highest.length + lowest.length;
  const proof = buildHighestScoringLeaguesIntro([...highest, ...lowest]);
  const secondHalfNote = secondHalf.length
    ? " Second-half goals run from the 46th minute to the final whistle."
    : "";

  return (
    <Fragment>
      <PageMeta noIndex={noIndex} />
      <SiteHeader withFooter wide beforeFooter={<StatsFooterAd />}>
        <StatHubLayout
          title="Highest and lowest scoring football leagues 2026/27"
          proof={proof}
          seo={{
            ...STAT_PAGE_SEO.highestScoringLeagues,
            intro: proof,
            updatedText: tableDate
              ? `Tables dated ${tableDate}, covering ${leagueCount} domestic leagues. Highest scoring means the most goals per match this season, and each league appears in one of the first two tables.${secondHalfNote}`
              : undefined,
          }}
          footer={
            <DataCitation
              asOf={dataAsOf}
              pageLabel="the highest- and lowest-scoring leagues tables"
            />
          }
          season={
            <ScoringTable
              id="highest-scoring"
              title="Leagues with the highest goals per match"
              ariaLabel="Highest scoring leagues table"
              rows={highest}
              lineKey="over25Percentage"
              lineLabel="Over 2.5%"
              lineShort="O2.5%"
              emptyText="No league averages in this list yet."
            />
          }
          today={
            <ScoringTable
              id="lowest-scoring"
              title="Leagues with the lowest goals per match"
              ariaLabel="Lowest scoring leagues table"
              rows={lowest}
              lineKey="under25Percentage"
              lineLabel="Under 2.5%"
              lineShort="U2.5%"
              emptyText="No low-scoring leagues in this list yet."
            />
          }
          below={
            over25.length || secondHalf.length ? (
              <Fragment>
                {over25.length ? <Over25Table rows={over25} /> : null}
                {secondHalf.length ? <SecondHalfTable rows={secondHalf} /> : null}
              </Fragment>
            ) : null
          }
        />
      </SiteHeader>
    </Fragment>
  );
}
