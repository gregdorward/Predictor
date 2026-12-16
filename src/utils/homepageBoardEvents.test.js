/**
 * @jest-environment jsdom
 */
import { hasHomepageFixturePaint } from "./homepageBoardEvents";

describe("hasHomepageFixturePaint", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  test("stays false while the board is only a skeleton", () => {
    document.body.innerHTML = `<div id="FixtureContainer"></div>`;
    expect(hasHomepageFixturePaint()).toBe(false);
  });

  test("is true once the settled empty or outage message is painted", () => {
    document.body.innerHTML = `<div id="FixtureContainer"><p class="NoFixtures">Sorry, match data is temporarily unavailable.</p></div>`;
    expect(hasHomepageFixturePaint()).toBe(true);
  });
});
