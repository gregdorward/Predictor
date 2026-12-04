import ShareableVisual from "./ShareableVisual";
import { buildLeagueRangeCard } from "../logic/leagueRangeCard";

function RangePole({ label, rows }) {
  return (
    <div className="LeagueRangeCard-pole">
      <h4 className="LeagueRangeCard-poleLabel">{label}</h4>
      <ol className="LeagueRangeCard-list">
        {rows.map((row) => (
          <li key={row.slug} className="LeagueRangeCard-row">
            <span className="LeagueRangeCard-name">{row.name}</span>
            <span className="LeagueRangeCard-value">{row.valueLabel}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function LeagueRangeShareCard({
  competitions,
  metricKey,
  generatedAt,
  lowSampleMatches,
}) {
  const card = buildLeagueRangeCard(competitions, metricKey, {
    generatedAt,
    lowSampleMatches,
  });

  if (!card.label) return null;

  if (!card.available) {
    return <p className="LeagueRangeCard-empty">{card.message}</p>;
  }

  return (
    <ShareableVisual
      className="LeagueRangeShare"
      filename={card.filename}
      shareTitle=""
      shareText={card.shareText}
      shareUrl={card.shareUrl}
    >
      <div className="LeagueRangeCardScroll">
        <article
          data-share-capture
          className="LeagueRangeCard"
          aria-labelledby="league-range-title"
        >
          <h3 id="league-range-title" className="LeagueRangeCard-title">
            {card.label}
          </h3>
          <div className="LeagueRangeCard-columns">
            <RangePole label="Highest" rows={card.high} />
            <RangePole label="Lowest" rows={card.low} />
          </div>
          <p className="LeagueRangeCard-gap">{card.gapLine}</p>
          {card.tieLine ? <p className="LeagueRangeCard-tie">{card.tieLine}</p> : null}
          <p className="LeagueRangeCard-trust">{card.trustLine}</p>
        </article>
      </div>
    </ShareableVisual>
  );
}
