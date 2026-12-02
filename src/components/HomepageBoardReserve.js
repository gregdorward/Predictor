import { Children, cloneElement, useEffect, useState } from "react";
import FirstScreenFixtureSkeleton from "./FirstScreenFixtureSkeleton";
import {
  HOMEPAGE_FIRST_SCREEN_EVENT,
  hasHomepageFixturePaint,
  isHomepageFirstScreen,
} from "../utils/homepageBoardEvents";

export default function HomepageBoardReserve({ children }) {
  const [hideSkeleton, setHideSkeleton] = useState(
    () => isHomepageFirstScreen() && hasHomepageFixturePaint()
  );
  const child = Children.only(children);
  const deferredApp = cloneElement(child, { suppressPlaceholder: true });

  useEffect(() => {
    if (hideSkeleton) return undefined;

    let raf = 0;
    const dismissAfterPaint = () => {
      if (!hasHomepageFixturePaint()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setHideSkeleton(true));
      });
    };

    dismissAfterPaint();
    window.addEventListener(HOMEPAGE_FIRST_SCREEN_EVENT, dismissAfterPaint);
    const observer = new MutationObserver(dismissAfterPaint);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener(HOMEPAGE_FIRST_SCREEN_EVENT, dismissAfterPaint);
    };
  }, [hideSkeleton]);

  return (
    <div className="HomepageBoardSlot">
      <FirstScreenFixtureSkeleton hidden={hideSkeleton} />
      {deferredApp}
    </div>
  );
}