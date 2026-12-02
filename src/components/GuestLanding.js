import dynamic from "next/dynamic";
import GuestLandingContentHub from "./GuestLandingContentHub";

const Login = dynamic(() => import("./Login"), {
  ssr: false,
  loading: () => (
    <div className="GuestLanding-authSkeleton" aria-hidden="true" />
  ),
});

export function GuestLandingAuth({
  showLogin = false,
  showMembershipNotice = false,
}) {
  return (
    <div
      id="guest-landing-auth-slot"
      className={`GuestLanding-card GuestLanding-auth GuestLanding-auth--top${
        showMembershipNotice ? " GuestLanding-auth--membershipPrompt" : ""
      }`}
      aria-busy={showLogin ? "false" : "true"}
      aria-label="Sign in"
    >
      {showMembershipNotice ? (
        <div
          id="guest-membership-notice"
          className="GuestLanding-membershipNotice"
          role="status"
        >
          <p className="GuestLanding-membershipNotice__title">
            An account is required for Premium membership
          </p>
          <p className="GuestLanding-membershipNotice__body">
            Sign up free or log in below. After that you can pick a weekly,
            monthly, or annual plan.
          </p>
        </div>
      ) : null}
      {showLogin ? <Login variant="landing" /> : (
        <div className="GuestLanding-authSkeleton" aria-hidden="true" />
      )}
    </div>
  );
}

export function GuestLandingRest() {
  return (
    <section className="GuestLanding" aria-label="More from Soccer Stats Hub">
      <div className="GuestLanding-cards GuestLanding-cards--afterApp">
        <GuestLandingContentHub />
      </div>
    </section>
  );
}
