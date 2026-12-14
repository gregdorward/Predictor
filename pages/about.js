import SiteHeader from "../src/components/SiteHeader";
import PageMeta from "../src/components/PageMeta";
import JsonLd from "../src/components/JsonLd";
import JourneyContentBreak from "../src/components/JourneyContentBreak";
import { ADSENSE_SLOTS } from "../src/constants/adsense";
import {
  StaticPageAboveFoldAd,
  StaticPageFooterAd,
} from "../src/components/StaticPageAds";
import { FOUNDER_AUTHOR_LABEL, buildFounderPersonSchema } from "../src/seo/authorConfig";
import { FEATURED_COMPETITION_SLUGS, getCompetitionBySlug } from "../src/seo/competitionCatalog";
import { SITE_URL } from "../src/seo/pageMetaConfig";

const ABOUT_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${SITE_URL}/about/#webpage`,
      url: `${SITE_URL}/about/`,
      name: "About Soccer Stats Hub",
      description:
        "Soccer Stats Hub publishes football statistics, transparent match predictions, and league research across about 50 competitions.",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      inLanguage: "en-GB",
      author: buildFounderPersonSchema(),
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Soccer Stats Hub",
      url: SITE_URL,
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <PageMeta />
      <JsonLd data={ABOUT_JSON_LD} />
      <SiteHeader showThemeToggle withFooter asMain={false} beforeFooter={<StaticPageFooterAd />}>
        <main className="StaticPage" id="ssh-content">
          <a href="/" className="HomeLink">
            Home
          </a>
          <h1>About Soccer Stats Hub</h1>
          <StaticPageAboveFoldAd placementId="about-above-fold" />
          <p>
            Soccer Stats Hub is a football statistics and predictions site for pre-match
            research. We use completed-match data, current form, and a published Poisson-based
            model to show BTTS and Over 2.5 trends, correct score probabilities, and curated
            multis across about 50 competitions.
          </p>
          <p>
            Competition pages summarise league-wide markets: average goals, BTTS rates, corner
            and card lines, home advantage, and team rankings. Fixture pages place
            head-to-head records, recent form, and model outputs side by side.
          </p>
          <JourneyContentBreak
            slot={ADSENSE_SLOTS.IN_ARTICLE_2}
            placementId="about-after-second-paragraph"
          />
          <p>
            Read our <a href="/methodology/">football prediction methodology</a> for how form,
            xG, odds, and the score grid fit together. The <a href="/faq/">FAQ</a> covers
            Premium pricing, affiliates, live scores, and similar topics.
          </p>

          <h2>Founder</h2>
          <p>
            Soccer Stats Hub was built by Greg ({FOUNDER_AUTHOR_LABEL}) for pre-match research
            you can check on the page: stats next to model outputs. We publish a public{" "}
            <a href="/articles/soccer-stats-hub-backtest-results/">backtest of match-result tips</a>{" "}
            and we do not run bookmaker affiliate links. Odds are research context, not sportsbook
            signups.
          </p>
          <p>
            Data comes from licensed football statistics feeds used across the competitions we
            cover. Longer articles may be drafted with software tools; Greg reviews and edits every
            published piece before it goes live.
          </p>

          <h2>Editorial policy</h2>
          <ul>
            <li>Predictions are statistical models, not guarantees or financial advice.</li>
            <li>League and market tables refresh when source feeds update; cite the page URL and date when sharing figures.</li>
            <li>We do not target competitor brand names in copy or metadata.</li>
            <li>
              Corrections: email{" "}
              <a href="mailto:support@soccerstatshub.com">support@soccerstatshub.com</a>.
            </li>
          </ul>

          <h2>Popular competitions</h2>
          <ul>
            {FEATURED_COMPETITION_SLUGS.map((slug) => {
              const competition = getCompetitionBySlug(slug);
              if (!competition) return null;
              return (
                <li key={slug}>
                  <a href={`/competition/${competition.slug}/`}>{competition.name}</a>
                </li>
              );
            })}
          </ul>
          <p>
            <a href="/competitions/">Browse all football competitions</a>
          </p>
          <JourneyContentBreak placementId="about-mid-page" />
          <h2>What we publish</h2>
          <ul>
            <li>
              Fixture pages with model probabilities, charts, and a{" "}
              <a href="/methodology/">documented prediction pipeline</a>
            </li>
            <li>League and market hubs from the Premier League and Champions League to MLS, J League, and beyond</li>
            <li>No bookmaker affiliate links. Odds are research context, not a signup funnel.</li>
            <li>
              Articles, season notes, and a{" "}
              <a href="/articles/soccer-stats-hub-backtest-results/">public backtest</a>
            </li>
            <li>
              <a href="/premier-league-2026-27/">Premier League 2026/27 preview</a> with sourced analysis
              and market odds
            </li>
          </ul>
          <h2>Responsible use</h2>
          <p>
            Soccer Stats Hub is for users aged 18 and over in jurisdictions where sports analysis
            services are permitted. Predictions are statistical models, not financial advice.
            Always gamble responsibly. More detail is in the <a href="/faq/">FAQ</a>.
          </p>
        </main>
      </SiteHeader>
    </>
  );
}
