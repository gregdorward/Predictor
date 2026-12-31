import PageMeta from "../src/components/PageMeta";
import SiteHeader from "../src/components/SiteHeader";
import GuestLandingGate from "../src/components/GuestLandingGate";
import { GuestLandingRest } from "../src/components/GuestLanding";
import GuestLandingReveal from "../src/components/GuestLandingReveal";
import HomepageBoardReserve from "../src/components/HomepageBoardReserve";
import DeferredApp from "../src/components/DeferredApp";
import { StaticPageFooterAd } from "../src/components/StaticPageAds";
import CancelSubscriptionLink from "../src/components/CancelSubscriptionLink";
import { fixtureBoardReserveCssVars } from "../src/utils/fixtureBoardReserve";
const HOMEPAGE_CACHE =
  "public, s-maxage=600, stale-while-revalidate=86400";

export default function HomePage() {
  return (
    <>
      <PageMeta />
      <SiteHeader
        showThemeToggle
        withFooter
        beforeFooter={
          <>
            <StaticPageFooterAd />
            <CancelSubscriptionLink />
          </>
        }
      >
        <div id="ssh-content" style={fixtureBoardReserveCssVars()}>
          <GuestLandingGate>
            <HomepageBoardReserve>
              <DeferredApp shellMounted />
            </HomepageBoardReserve>
          </GuestLandingGate>
          <GuestLandingReveal>
            <GuestLandingRest />
          </GuestLandingReveal>
        </div>
      </SiteHeader>
    </>
  );
}

export async function getServerSideProps({ res }) {
  res.setHeader("Cache-Control", HOMEPAGE_CACHE);
  return { props: {} };
}
