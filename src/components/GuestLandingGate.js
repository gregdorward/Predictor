import { useEffect, useState } from "react";
import { useAuth } from "../logic/authProvider";
import { MEMBERSHIP_LOGIN_PROMPT_EVENT } from "../logic/requestUpgrade";
import { requestAppLoad } from "../utils/loadApp";
import { GuestLandingAuth } from "./GuestLanding";
import HomeWelcomeHeader from "./HomeWelcomeHeader";

function wantsMembershipFromUrl() {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("upgrade") === "1";
}

export default function GuestLandingGate({ children }) {
  const { user, loading } = useAuth();
  const [showMembershipNotice, setShowMembershipNotice] = useState(false);

  useEffect(() => {
    if (loading || user) return undefined;

    const reveal = () => setShowMembershipNotice(true);
    if (wantsMembershipFromUrl()) reveal();

    window.addEventListener(MEMBERSHIP_LOGIN_PROMPT_EVENT, reveal);
    return () => window.removeEventListener(MEMBERSHIP_LOGIN_PROMPT_EVENT, reveal);
  }, [loading, user]);

  useEffect(() => {
    requestAppLoad();
  }, []);

  const signedIn = !loading && user;

  return (
    <>
      {signedIn ? null : (
        <>
          <h1 className="sr-only">Football stats and match previews</h1>
          <GuestLandingAuth
            showLogin={!loading}
            showMembershipNotice={showMembershipNotice}
          />
          <HomeWelcomeHeader as="h2" />
        </>
      )}
      {children}
    </>
  );
}
