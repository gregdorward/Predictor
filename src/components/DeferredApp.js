import { useEffect, useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import { isAppLoadRequested, LOAD_APP_EVENT } from "../utils/loadApp";

function DeferredAppPlaceholder() {
  return <div className="DeferredApp-placeholder" aria-hidden="true" />;
}

// Start the fixture app download with the page, instead of after auth resolves.
let appImport;
if (typeof window !== "undefined") {
  appImport = import("../App");
}

const App = dynamic(() => appImport || import("../App"), {
  ssr: false,
  loading: () => <DeferredAppPlaceholder />,
});

function AppMountNotifier({ onReady, children }) {
  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  return children;
}

export default function DeferredApp({
  shellMounted = false,
  suppressPlaceholder = false,
  onAppReady,
}) {
  const [load, setLoad] = useState(
    () => typeof window !== "undefined" && isAppLoadRequested()
  );

  useEffect(() => {
    const enable = () => setLoad((current) => current || true);
    window.addEventListener(LOAD_APP_EVENT, enable);
    return () => window.removeEventListener(LOAD_APP_EVENT, enable);
  }, []);

  if (!load) {
    return suppressPlaceholder ? null : <DeferredAppPlaceholder />;
  }

  return (
    <AppMountNotifier onReady={onAppReady}>
      <App shellMounted={shellMounted} />
    </AppMountNotifier>
  );
}
