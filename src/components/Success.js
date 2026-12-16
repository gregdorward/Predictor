import { useEffect, Fragment } from "react";
import PageMeta from "./PageMeta";
import Footer from "./Footer";

function isTrialSuccess() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("trial") === "1";
}

export const SuccessPage = () => {
  const trial = isTrialSuccess();

  useEffect(() => {
    if (trial) return undefined;
    if (typeof window.gtag === "function") {
      window.gtag("event", "ads_conversion_Purchase_Page_load_http_1", {});
    } else {
      console.warn("gtag is not loaded yet");
    }
    return undefined;
  }, [trial]);

  return (
    <Fragment>
      <PageMeta />
      <h1>
        {trial
          ? "Your 48-hour free trial has started."
          : "Payment Successful! Thank you for subscribing."}
      </h1>
      {trial ? <p>You will not be charged.</p> : null}
      <p>
        <a href="/" className="PaymentReturn">
          Return to Soccer Stats Hub
        </a>
      </p>
      <Footer />
    </Fragment>
  );
};
