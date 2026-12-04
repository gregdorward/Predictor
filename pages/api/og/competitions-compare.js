import { ImageResponse } from "next/og";
import { buildLeagueRangeCard } from "../../../src/logic/leagueRangeCard";
import {
  OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  SITE_NAME,
} from "../../../src/seo/pageMetaConfig";
import { fetchCompetitionOverview } from "../../../src/seo/serverFetch";

export const config = { runtime: "edge" };

const CACHE_CONTROL = "public, s-maxage=3600, stale-while-revalidate=86400";

const TEXT = "#020029";
const RULE = "#e0dee8";
const ORANGE = "#fe8c00";
const GREEN = "#28a04c";

function Pole({ label, rows, edge }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        padding: "18px 36px 4px",
        borderLeft: edge === "low" ? `1px solid ${RULE}` : "0",
      }}
    >
      <div
        style={{
          display: "flex",
          color: TEXT,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 1.1,
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      {rows.map((row, index) => (
        <div
          key={row.slug}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: "7px 0",
            borderBottom: `1px solid ${RULE}`,
          }}
        >
          <div
            style={{
              display: "flex",
              flex: 1,
              color: TEXT,
              fontSize: index === 0 ? 30 : 24,
              fontWeight: index === 0 ? 700 : 600,
              lineHeight: 1.15,
            }}
          >
            {row.name}
          </div>
          <div
            style={{
              display: "flex",
              color: TEXT,
              backgroundColor: ORANGE,
              fontSize: index === 0 ? 36 : 28,
              fontWeight: 700,
              lineHeight: 1,
              padding: "6px 10px",
              borderRadius: 6,
            }}
          >
            {row.valueLabel}
          </div>
        </div>
      ))}
    </div>
  );
}

function renderCard(card) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#ffffff",
          color: TEXT,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            backgroundColor: ORANGE,
            color: TEXT,
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: -0.6,
            lineHeight: 1.1,
            padding: "22px 36px",
          }}
        >
          {card.label}
        </div>
        <div style={{ display: "flex" }}>
          <Pole label="Highest" rows={card.high} edge="high" />
          <Pole label="Lowest" rows={card.low} edge="low" />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            padding: "16px 36px 18px",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: TEXT }}>
            {card.gapLine}
          </div>
          {card.tieLine ? (
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: TEXT }}>
              {card.tieLine}
            </div>
          ) : null}
          <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: TEXT }}>
            {card.trustLine}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: "auto",
            padding: "16px 36px",
            backgroundColor: ORANGE,
          }}
        >
          <div
            style={{
              width: 8,
              height: 28,
              borderRadius: 2,
              backgroundColor: GREEN,
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", color: TEXT, fontSize: 22, fontWeight: 800 }}>
              {SITE_NAME}
            </div>
            <div style={{ display: "flex", color: TEXT, fontSize: 18, fontWeight: 600 }}>
              soccerstatshub.com
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      headers: { "Cache-Control": CACHE_CONTROL },
    }
  );
}

function redirectToDefaultImage() {
  return Response.redirect(OG_IMAGE, 302);
}

export default async function handler(req) {
  if (req.method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": CACHE_CONTROL,
      },
    });
  }

  if (req.method && req.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" },
    });
  }

  try {
    const overview = await fetchCompetitionOverview();
    const card = buildLeagueRangeCard(overview?.competitions, "avgGoals", {
      generatedAt: overview?.generatedAt,
      lowSampleMatches: overview?.lowSampleMatches,
    });
    if (!card.available) return redirectToDefaultImage();
    return renderCard(card);
  } catch {
    return redirectToDefaultImage();
  }
}
