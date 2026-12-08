import HighestScoringLeagues from "../src/components/HighestScoringLeagues";
import JsonLd from "../src/components/JsonLd";
import { buildHighestScoringLeaguesJsonLd } from "../src/seo/scoringLeaguesJsonLd";
import { fetchCompetitionOverview } from "../src/seo/serverFetch";
import { buildScoringLeagueTables, overviewDate } from "../src/seo/leagueHubData";

export default function HighestScoringLeaguesPage({
  highest,
  lowest,
  over25,
  secondHalf,
  dataAsOf,
}) {
  const noIndex = highest.length + lowest.length === 0;

  return (
    <>
      {noIndex ? null : (
        <JsonLd
          data={buildHighestScoringLeaguesJsonLd({
            highCount: highest.length,
            lowCount: lowest.length,
            over25Count: over25.length,
            secondHalfCount: secondHalf.length,
            dataAsOf,
          })}
        />
      )}
      <HighestScoringLeagues
        highest={highest}
        lowest={lowest}
        over25={over25}
        secondHalf={secondHalf}
        dataAsOf={dataAsOf}
        noIndex={noIndex}
      />
    </>
  );
}

export async function getServerSideProps() {
  const overview = await fetchCompetitionOverview();
  const { highest, lowest, over25, secondHalf } = buildScoringLeagueTables(overview);
  return {
    props: {
      highest,
      lowest,
      over25,
      secondHalf,
      dataAsOf: overviewDate(overview),
    },
  };
}
