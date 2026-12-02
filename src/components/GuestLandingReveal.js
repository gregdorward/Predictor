import { useEffect, useState } from "react";
import {
  HOMEPAGE_BOARD_READY_EVENT,
  isHomepageBoardReady,
} from "../utils/homepageBoardEvents";

/**
 * Keeps SSR hub markup in the document for crawlers but out of layout until the
 * fixture board stops growing (avoids GuestLanding riding down the page).
 */
export default function GuestLandingReveal({ children }) {
  const [ready, setReady] = useState(() => isHomepageBoardReady());

  useEffect(() => {
    if (ready) return undefined;
    const reveal = () => setReady(true);
    window.addEventListener(HOMEPAGE_BOARD_READY_EVENT, reveal);
    return () => window.removeEventListener(HOMEPAGE_BOARD_READY_EVENT, reveal);
  }, [ready]);

  return (
    <div
      className={`GuestLandingReveal${ready ? " GuestLandingReveal--ready" : ""}`}
    >
      {children}
    </div>
  );
}