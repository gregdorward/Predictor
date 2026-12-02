import {
  FIRST_SCREEN_MAX_LEAGUES,
  FIRST_SCREEN_MIN_FIXTURES,
} from "../logic/firstScreenFixtures";
import { firstScreenSkeletonRowGroups } from "../utils/fixtureBoardReserve";

export default function FirstScreenFixtureSkeleton({ hidden = false }) {
  const groups = firstScreenSkeletonRowGroups(
    FIRST_SCREEN_MIN_FIXTURES,
    FIRST_SCREEN_MAX_LEAGUES
  );

  return (
    <div
      className={`FirstScreenFixtureSkeleton${
        hidden ? " FirstScreenFixtureSkeleton--hidden" : ""
      }`}
      aria-hidden="true"
    >
      <div className="FirstScreenFixtureSkeleton-chrome">
        <span className="FirstScreenFixtureSkeleton-chromeBar FirstScreenFixtureSkeleton-chromeBar--freeTier" />
        <span className="FirstScreenFixtureSkeleton-chromeBar FirstScreenFixtureSkeleton-chromeBar--dates" />
        <span className="FirstScreenFixtureSkeleton-chromeBar FirstScreenFixtureSkeleton-chromeBar--options" />
      </div>
      <ul className="FirstScreenFixtureSkeleton-list">
        {groups.map((rowCount, leagueIndex) => (
          <li key={`league-${leagueIndex}`} className="FirstScreenFixtureSkeleton-group">
            <span className="FirstScreenFixtureSkeleton-league" />
            <ul className="FirstScreenFixtureSkeleton-rows">
              {Array.from({ length: rowCount }, (_, rowIndex) => (
                <li
                  key={`row-${leagueIndex}-${rowIndex}`}
                  className="FirstScreenFixtureSkeleton-row"
                />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}