export const HOMEPAGE_BOARD_READY_EVENT = "ssh-homepage-board-ready";
export const HOMEPAGE_FIRST_SCREEN_EVENT = "ssh-homepage-first-screen";

export function markHomepageBoardReady() {
  if (typeof window === "undefined") return;
  window.__sshHomepageBoardReady = true;
  window.dispatchEvent(new Event(HOMEPAGE_BOARD_READY_EVENT));
}

export function markHomepageFirstScreen() {
  if (typeof window === "undefined") return;
  if (window.__sshHomepageFirstScreen) return;
  window.__sshHomepageFirstScreen = true;
  window.dispatchEvent(new Event(HOMEPAGE_FIRST_SCREEN_EVENT));
}

export function isHomepageBoardReady() {
  return typeof window !== "undefined" && Boolean(window.__sshHomepageBoardReady);
}

export function isHomepageFirstScreen() {
  return typeof window !== "undefined" && Boolean(window.__sshHomepageFirstScreen);
}

export function hasHomepageFixturePaint() {
  if (typeof document === "undefined") return false;
  const container = document.getElementById("FixtureContainer");
  if (!container) return false;
  return Boolean(
    container.querySelector(
      ".FixtureList-row, .individualFixturefalse, .leagueName, .NoFixtures"
    )
  );
}