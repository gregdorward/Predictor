export const LOAD_APP_EVENT = "ssh:load-app";

let appLoadRequested = false;

export function isAppLoadRequested() {
  return appLoadRequested;
}

export function requestAppLoad() {
  if (typeof window === "undefined") return;
  appLoadRequested = true;
  window.dispatchEvent(new Event(LOAD_APP_EVENT));
}
