import { useEffect, useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import { LOAD_APP_EVENT } from "../utils/loadApp";

function DeferredAppPlaceholder() {
  return <div className="DeferredApp-placeholder" aria-hidden="true" />;
}

const App = dynamic(() => import("../App"), {
  ssr: false,
  loading: () => <DeferredAppPlaceholder />,
});

function AppMountNotifier({ onReady, children }) {
  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  return children;
}

export default function DeferredApp({ shellMounted = false, onAppReady }) {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const enable = () => setLoad((current) => current || true);
    window.addEventListener(LOAD_APP_EVENT, enable);
    return () => window.removeEventListener(LOAD_APP_EVENT, enable);
  }, []);

  if (!load) {
    return <DeferredAppPlaceholder />;
  }

  return (
    <AppMountNotifier onReady={onAppReady}>
      <App shellMounted={shellMounted} />
    </AppMountNotifier>
  );
}
