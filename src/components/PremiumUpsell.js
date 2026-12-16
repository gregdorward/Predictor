import { useEffect, useState } from "react";
import { handleCheckout } from "../logic/stripeCheckout";
import { isReactSnap } from "../firebase";
import { useAuth } from "../logic/authProvider";
import { FREE_DAILY_PREDICTION_LIMIT } from "../logic/freePredictionAllowance";
import {
  promptGuestLoginOnPage,
  UPGRADE_HOME_HREF,
} from "../logic/requestUpgrade";

const PRICE_IDS = {
  weekly: "price_1SxC9QBrqiWlVPadyHJj3Y91",
  yearly: "price_1SxCPDBrqiWlVPad3nFXzU1B",
  monthly: "price_1SxCGuBrqiWlVPadO7N4jpQJ",
};

function formatPrice(amount, currency) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: ["jpy", "krw"].includes(currency) ? 0 : 2,
  }).format(amount);
}

function detectCurrency() {
  const locale = navigator.language || "en-US";
  const regionMap = {
    "en-AU": "aud",
    "en-CA": "cad",
    "en-GB": "gbp",
    "en-SG": "sgd",
    "en-NZ": "nzd",
    "da-DK": "dkk",
    "sv-SE": "sek",
    "de-CH": "chf",
    "fr-CH": "chf",
    "ar-SA": "sar",
    "en-NG": "ngn",
    "ko-KR": "krw",
  };
  if (regionMap[locale]) return regionMap[locale];

  const language = locale.split("-")[0];
  const languageMap = {
    ja: "jpy",
    de: "eur",
    fr: "eur",
    it: "eur",
    es: "eur",
    nl: "eur",
  };
  return languageMap[language] || "usd";
}

function promptLoginOrHome() {
  if (promptGuestLoginOnPage()) return;
  window.location.assign(UPGRADE_HOME_HREF);
}

const DEFAULT_FULL_DESCRIPTION =
  "Every fixture stays free to browse with odds and form. Premium adds predicted scores and 1X2 on every match, full multis, BTTS and Over 2.5 lists, match previews past your daily allowance, full fixture season stats beyond Key Stats, streaks and upcoming fixtures.";

const DEFAULT_COMPACT_DESCRIPTION =
  "Unlimited predictions and 1X2 on every fixture, full tip lists, full fixture season stats beyond Key Stats, streaks, and match previews past your daily free limit.";

const DEFAULT_BANNER_DESCRIPTION =
  "Unlimited predictions, full tip lists, full fixture season stats beyond Key Stats, and ad-free browsing. Cancel anytime.";

/**
 * @param {{
 *   variant?: "full" | "compact" | "banner",
 *   headline?: string,
 *   description?: string,
 *   className?: string,
 * }} props
 */
export default function PremiumUpsell({
  variant = "full",
  headline,
  description,
  className = "",
}) {
  const { user, loading: authLoading, trialAvailable } = useAuth();
  const [pricing, setPricing] = useState(null);
  const [currency, setCurrency] = useState("usd");
  const compact = variant === "compact";
  const banner = variant === "banner";

  useEffect(() => {
    if (isReactSnap || typeof window === "undefined") return undefined;
    const nextCurrency = detectCurrency();
    setCurrency(nextCurrency);
    let cancelled = false;
    fetch(
      `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}pricing?currency=${nextCurrency}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setPricing(data);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubscribeClick = (priceId) => {
    if (user) {
      handleCheckout(priceId, currency);
      return;
    }
    promptLoginOrHome();
  };

  const handleTrialClick = () => {
    if (user) {
      handleCheckout(PRICE_IDS.monthly, currency, { trial: true });
      return;
    }
    promptLoginOrHome();
  };

  const showTrial = authLoading ? false : !user || trialAvailable;

  const title =
    headline ||
    (banner || compact ? "Unlock with Premium" : "Unlock Premium");
  const body =
    description ||
    (banner
      ? DEFAULT_BANNER_DESCRIPTION
      : compact
        ? DEFAULT_COMPACT_DESCRIPTION
        : DEFAULT_FULL_DESCRIPTION);

  const subscriptionOptions = pricing ? (
    <div className="SubscriptionOptions">
      <div className="OptionCard">
        <span className="Price">
          {formatPrice(pricing.weekly.amount, pricing.weekly.currency)}
          <span>/week</span>
        </span>
        <button type="button" onClick={() => handleSubscribeClick(PRICE_IDS.weekly)}>
          Get Weekly
        </button>
      </div>

      <div className="OptionCard featured">
        <div className="Badge">Best Value</div>
        <span className="Price">
          {formatPrice(pricing.yearly.amount, pricing.yearly.currency)}
          <span>/year</span>
        </span>
        <button type="button" onClick={() => handleSubscribeClick(PRICE_IDS.yearly)}>
          Go Annual
        </button>
      </div>

      <div className="OptionCard">
        <span className="Price">
          {formatPrice(pricing.monthly.amount, pricing.monthly.currency)}
          <span>/month</span>
        </span>
        <button type="button" onClick={() => handleSubscribeClick(PRICE_IDS.monthly)}>
          Get Monthly
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      className={`PremiumUpsell ssh-auto-ads-exclude${compact ? " PremiumUpsell--compact" : ""}${banner ? " PremiumUpsell--banner" : ""
        }${className ? ` ${className}` : ""}`}
    >
      {banner ? (
        <div className="PremiumUpsell-bannerLayout">
          <div className="UpsellHeader PremiumUpsell-bannerCopy">
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
          {subscriptionOptions}
        </div>
      ) : (
        <>
          <div className="UpsellHeader">
            {compact ? <h3>{title}</h3> : <h2>{title}</h2>}
            <p>{body}</p>
          </div>

          {compact ? (
            <ul className="PremiumUpsell-compactBenefits">
              <li>Unlimited predicted scores &amp; 1X2 probabilities</li>
              <li>
                Full fixture season stats: Attacking, Defensive, In Possession,
                Out Of Possession, Form, and more (Key Stats stays free)
              </li>
              <li>Full tip lists, value picks, streaks, AI previews and chart access</li>
            </ul>
          ) : (
            <div className="FeatureComparison">
              <div className="FeatureGroup FeatureGroup--free">
                <h3>Free tier</h3>
                <ul>
                  <li>Full fixture board with odds and form</li>
                  <li className="limited">
                    {FREE_DAILY_PREDICTION_LIMIT} predicted scores / 1X2 unlocks per day
                  </li>
                  <li className="limited">Capped multi tips, BTTS and Over 2.5 lists</li>
                  <li className="limited">BTTS, Over 2.5 stats hubs</li>
                  <li className="limited">Competition stats, comparisons and market reliability</li>
                  <li className="limited">
                    Monthly prediction league. Top profit wins one month of Premium.
                  </li>
                </ul>
              </div>
              <div className="FeatureDivider" aria-hidden="true">
                <span className="FeatureDivider-label">vs</span>
              </div>
              <div className="FeatureGroup FeatureGroup--premium premium">
                <h3>Premium</h3>
                <ul>
                  <li>Ad-free browsing</li>
                  <li>Predictions for every match</li>
                  <li>Full multi tips, BTTS and Over 2.5 lists</li>
                  <li>Match previews for every fixture</li>
                  <li>
                    Full fixture season stats beyond Key Stats, including
                    Attacking, Defensive, In Possession, Out Of Possession, and
                    Form
                  </li>
                  <li>Full value and stats-based tips in Multis and Insights</li>
                  <li>Full head-to-head charts and rankings on every fixture</li>
                </ul>
              </div>
            </div>
          )}

          {subscriptionOptions}
        </>
      )}

      {showTrial ? (
        <div className="TrialOffer">
          <button type="button" onClick={handleTrialClick}>
            Start 48-hour free trial
          </button>
          <p>No card required, no commitment. Get Premium for 48 hours and see if you like what we offer.</p>
        </div>
      ) : null}

      {!banner ? (
        <p className="TrustNote">
          Secure payments via <strong>Stripe</strong>. Cancel anytime, no contracts.
        </p>
      ) : null}
    </div>
  );
}
