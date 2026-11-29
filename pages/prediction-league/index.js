import JsonLd from "../../src/components/JsonLd";
import PageMeta from "../../src/components/PageMeta";
import PredictionLeagueClient from "../../src/components/PredictionLeagueClient";
import SiteHeader from "../../src/components/SiteHeader";
import JourneyContentBreak from "../../src/components/JourneyContentBreak";
import {
  StaticPageAboveFoldAd,
  StaticPageFooterAd,
} from "../../src/components/StaticPageAds";
import StatPageSeoContent, {
  StatPageSeoFaq,
} from "../../src/components/StatPageSeoContent";
import {
  PREDICTION_LEAGUE_STARTING_BUDGET,
  getMonthKey,
  getMonthLabel,
} from "../../src/logic/predictionLeague";
import { fetchLeaderboard } from "../../src/seo/serverFetch";
import { SITE_URL } from "../../src/seo/pageMetaConfig";

const CANONICAL_PATH = "/prediction-league";
const PAGE_URL = `${SITE_URL}/prediction-league/`;

const FAQ_ITEMS = [
  {
    question: "Who appears on this table?",
    answer:
      "Anyone with a free account who sets a display name and submits at least one slip in the current month from the home page bet slip. Click \"Get Predictions & Stats\" for the day, add selections, and submit before kick-off. Without a display name we may still track profit in the app, but you will not appear on this board.",
  },
  {
    question: "How is monthly profit calculated?",
    answer:
      "Each settled slip updates the running total for the calendar month. A winner adds (stake × decimal odds) minus stake. A loss subtracts the stake. Pending slips do not move the figure until every leg has a result. ROI on the table is that month's profit divided by the total staked on your slips in the same month.",
  },
  {
    question: `What are the ${PREDICTION_LEAGUE_STARTING_BUDGET} starting units?`,
    answer: `They are a virtual bank for slip tracking, not real money and not withdrawable. New accounts start on ${PREDICTION_LEAGUE_STARTING_BUDGET} units. The leaderboard ranks by profit made in the month, not by how many units remain in the bank.`,
  },
  {
    question: "What does the monthly winner receive?",
    answer:
      "The tipster with the highest profit that calendar month gets one month of Premium on Soccer Stats Hub. We apply it to the winning account. It is not cash.",
  },
  {
    question: "When does the ranking reset?",
    answer:
      "At the start of each calendar month. Only slips submitted in that month count here. The same month window applies to the Prediction League table on the home page.",
  },
];

function buildJsonLd(monthLabel) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        name: `Prediction League: ${monthLabel}`,
        description:
          "Public monthly Prediction League standings for Soccer Stats Hub tipsters, ranked by profit and ROI.",
        url: PAGE_URL,
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Prediction League",
            item: PAGE_URL,
          },
        ],
      },
    ],
  };
}

export default function PredictionLeaguePage({
  initialLeaderboard,
  monthKey,
  monthLabel,
}) {
  return (
    <>
      <PageMeta canonicalPath={CANONICAL_PATH} />
      <JsonLd data={buildJsonLd(monthLabel)} />
      <SiteHeader showThemeToggle withFooter asMain={false} beforeFooter={<StaticPageFooterAd />}>
        <div id="ssh-content" className="journey-content">
          <main className="StatPageMain prediction-league-page">
            <h1>Prediction League</h1>
            <p className="StatPageSubtitle">
              The {monthLabel} table ranks tipsters by profit and ROI.
            </p>

            <StaticPageAboveFoldAd placementId="prediction-league-above-fold" />

            <StatPageSeoContent
              intro={`Each calendar month we rank tipsters by profit on slips submitted from the home page bet slip. Sign in, set a display name, and submit at least one slip before kick-off. New accounts get ${PREDICTION_LEAGUE_STARTING_BUDGET} virtual units to track stakes on singles, long shots, or multis. The units are not real money. The highest monthly profit wins one month of Premium.`}
              updatedText="The table updates when someone submits a slip and when legs on open slips settle."
              relatedLinks={[
                { label: "Home (submit tips)", href: "/" },
                { label: "Methodology", href: "/methodology/" },
                { label: "FAQ", href: "/faq/" },
              ]}
              faqItems={FAQ_ITEMS}
            />

            <JourneyContentBreak placementId="prediction-league-before-table" />

            <PredictionLeagueClient
              initialLeaderboard={initialLeaderboard}
              monthKey={monthKey}
            />

            <JourneyContentBreak placementId="prediction-league-before-faq" />

            <StatPageSeoFaq faqItems={FAQ_ITEMS} />
          </main>
        </div>
      </SiteHeader>
    </>
  );
}

export async function getServerSideProps({ res }) {
  const monthKey = getMonthKey();
  const monthLabel = getMonthLabel(monthKey);
  const initialLeaderboard = await fetchLeaderboard(monthKey);
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=120, stale-while-revalidate=600"
  );

  return {
    props: {
      initialLeaderboard: initialLeaderboard || [],
      monthKey,
      monthLabel,
    },
  };
}
