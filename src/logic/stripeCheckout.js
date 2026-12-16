import { loadStripe } from "@stripe/stripe-js";
import { getAuth } from "firebase/auth";
import { isReactSnap } from "../firebase";

let stripePromise = null;

const getStripe = () => {
  if (typeof window === "undefined" || isReactSnap) return null;
  if (!stripePromise) {
    stripePromise = loadStripe(
      "pk_live_51QojxLBrqiWlVPadBxhtoj499YzoC8YjFUIVQwCcTe8B7ZUG47NbYAam2wvNox2mUmzd0WgQh4PWKaIQaxKxubig00yEzjNuVQ"
    );
  }
  return stripePromise;
};

export { stripePromise };

export const handleCheckout = async (priceId, currency = "usd", options = {}) => {
  const trial = options.trial === true;
  const stripe = await getStripe();

  if (!stripe) {
    console.warn("Stripe not initialized. Are you prerendering?");
    return;
  }

  let user = null;
  if (typeof window !== "undefined") {
    user = getAuth().currentUser;
  }

  if (!user) {
    alert(
      trial
        ? "Please sign-up or login before starting a trial"
        : "Please sign-up or login before purchasing"
    );
    return;
  }

  const failureMessage = trial
    ? "Could not start the free trial. Please try again."
    : "Could not start checkout. Please try again.";

  let response;
  try {
    response = await fetch(
      `${process.env.NEXT_PUBLIC_EXPRESS_SERVER}create-checkout-session`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId,
          uid: user.uid,
          currency: currency.toLowerCase(),
          ...(trial ? { trial: true } : {}),
        }),
      }
    );
  } catch (error) {
    console.error("Checkout request failed:", error);
    alert(failureMessage);
    return;
  }

  let payload = {};
  try {
    payload = await response.json();
  } catch (error) {
    console.error("Checkout response was not JSON:", error);
    alert(failureMessage);
    return;
  }

  if (!response.ok || !payload.id) {
    alert(payload.error || failureMessage);
    return;
  }

  const result = await stripe.redirectToCheckout({ sessionId: payload.id });

  if (result.error) {
    console.error("Checkout error:", result.error.message);
  }
};
