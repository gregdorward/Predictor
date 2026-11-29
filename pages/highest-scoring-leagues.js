import HighestScoringLeagues from "../src/components/HighestScoringLeagues";
import JsonLd from "../src/components/JsonLd";
import { buildHighestScoringLeaguesJsonLd } from "../src/seo/scoringLeaguesJsonLd";
import {
  loadHighestScoringLeagueRows,
  loadU25Rows,
} from "../src/seo/statPageData";

export default function HighestScoringLeaguesPage({
  initialRows,
  initialLowScoringRows,
  dataAsOf,
}) {
  return (
    <>
      <JsonLd
        data={buildHighestScoringLeaguesJsonLd({
          highCount: initialRows?.length || 0,
          lowCount: initialLowScoringRows?.length || 0,
          dataAsOf,
        })}
      />
      <HighestScoringLeagues
        initialRows={initialRows}
        initialLowScoringRows={initialLowScoringRows}
        dataAsOf={dataAsOf}
      />
    </>
  );
}

export async function getServerSideProps() {
  const [initialRows, initialLowScoringRows] = await Promise.all([
    loadHighestScoringLeagueRows(),
    loadU25Rows(),
  ]);
  return {
    props: {
      initialRows,
      initialLowScoringRows,
      dataAsOf: new Date().toISOString().slice(0, 10),
    },
  };
}
