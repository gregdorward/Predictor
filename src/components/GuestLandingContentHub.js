import { GUEST_LANDING_HUB_BANDS } from "../content/guestLandingContentHub";

function bandClassName(emphasis) {
  if (emphasis === "primary") return "GuestLanding-hubBand GuestLanding-hubBand--primary";
  if (emphasis === "quiet") return "GuestLanding-hubBand GuestLanding-hubBand--quiet";
  return "GuestLanding-hubBand";
}

export default function GuestLandingContentHub() {
  return (
    <div className="GuestLanding-card GuestLanding-about">
      <nav className="GuestLanding-hub" aria-labelledby="guest-hub-main">
        <h2 className="GuestLanding-hubTitle" id="guest-hub-main">
          Also on Soccer Stats Hub
        </h2>
        {GUEST_LANDING_HUB_BANDS.map((band) => (
          <section
            key={band.id}
            className={bandClassName(band.emphasis)}
            aria-labelledby={`guest-hub-${band.id}`}
          >
            <h3 className="GuestLanding-hubBandTitle" id={`guest-hub-${band.id}`}>
              {band.title}
            </h3>
            <ul className="GuestLanding-hubGrid">
              {band.tiles.map((tile) => (
                <li key={tile.href} className="GuestLanding-hubGridItem">
                  <a href={tile.href} className="GuestLanding-hubTile">
                    <span className="GuestLanding-hubTileTitle">{tile.title}</span>
                    <span className="GuestLanding-hubTileHook">{tile.hook}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}