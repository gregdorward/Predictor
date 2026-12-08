import BTTSFixtures from "../src/components/BTTSFixtures";
import { buildBttsLeagueRows } from "../src/seo/leagueHubData";
import { fetchCompetitionOverview } from "../src/seo/serverFetch";
import {
  loadBttsFixtureRows,
  loadBttsNoTeamRows,
  loadBttsTeamRows,
} from "../src/seo/statPageData";

export default function BttsFixturesPage({
  initialRows,
  initialTeamRows,
  initialNoTeamRows,
  leagueRows,
}) {
  return (
    <BTTSFixtures
      initialRows={initialRows}
      initialTeamRows={initialTeamRows}
      initialNoTeamRows={initialNoTeamRows}
      leagueRows={leagueRows}
    />
  );
}

export async function getServerSideProps({ res }) {
  const [initialRows, initialTeamRows, initialNoTeamRows, overview] =
    await Promise.all([
      loadBttsFixtureRows(),
      loadBttsTeamRows(),
      loadBttsNoTeamRows(),
      fetchCompetitionOverview(),
    ]);
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=120, stale-while-revalidate=600"
  );
  return {
    props: {
      initialRows,
      initialTeamRows,
      initialNoTeamRows,
      leagueRows: buildBttsLeagueRows(overview),
    },
  };
}
