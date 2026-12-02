// Inlined in _document.js so the guest landing paints before the main JS/CSS bundle.
const GUEST_LANDING_CRITICAL_CSS = `
:root {
  --header-height: 5em;
  --content-max-width: 1400px;
  --content-padding-x: 1.5em;
  --background-color: #ffffff;
  --third-background-color: rgb(225, 225, 225);
  --text-color: #020029;
  --button-border-color: rgba(2, 0, 41, 0.14);
  --primary-color: #fe8c00;
  --faint-text: #454545;
}
body.dark-mode {
  --background-color: #000000;
  --third-background-color: #1b1b1b;
  --text-color: #ffffff;
  --button-border-color: rgba(255, 255, 255, 0.14);
  --primary-color: #f57701;
  --faint-text: #c7c7c7;
}
body {
  margin: 0;
  min-height: 100%;
  padding-top: var(--header-height);
  font-family: 'Open Sans', system-ui, sans-serif;
  font-size: 1em;
  font-weight: 600;
  text-align: center;
  color: var(--text-color);
  background-color: var(--background-color);
  overflow-x: hidden;
  max-width: 100%;
  padding-bottom: 80px;
}
html {
  overflow-x: hidden;
  max-width: 100%;
}
.DarkMode {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 1em;
  background-color: var(--background-color);
  z-index: 1000;
  box-sizing: border-box;
}
.DarkMode .logo-container {
  flex: 0 1 auto;
  min-width: 0;
  max-height: 3.25em;
  max-width: calc(100% - 8rem);
  margin: 0;
  justify-content: flex-start;
}
.DarkMode .responsive-logo {
  max-width: 10em;
  width: 100%;
  height: auto;
}
.HeaderActions {
  position: absolute;
  right: 1em;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 0.5em;
  flex-shrink: 0;
}
.HamburgerMenuButton {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: unset;
  width: auto;
  margin: 0;
  padding: 0.25em;
  background: transparent;
  border: none;
  box-shadow: none;
  color: var(--text-color);
}
.WC26Banner {
  display: block;
  width: 100%;
  max-width: var(--content-max-width);
  min-height: 3.25em;
  margin: 1.25em auto 0.4em;
  padding: 0.35em var(--content-padding-x) 0;
  box-sizing: border-box;
  text-decoration: none;
  color: #ffffff;
}
.WC26Banner__inner {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  gap: 0.4em 0.65em;
  padding: 0.35em 0.75em;
  border-radius: 8px;
  box-sizing: border-box;
}
.WC26Banner__badge {
  flex-shrink: 0;
  padding: 0.12em 0.45em;
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1.2;
}
.WC26Banner__copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  min-width: 0;
}
.WC26Banner__title {
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
}
.WC26Banner__label--long,
.WC26Banner__sub,
.WC26Banner__cta {
  display: none;
}
body > #__next {
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--content-max-width);
  margin-left: auto;
  margin-right: auto;
  padding-left: 2em;
  padding-right: 2em;
  box-sizing: border-box;
  align-items: stretch;
  overflow-x: hidden;
  font-size: 1.05em;
  font-weight: 600;
}
body > #__next > * {
  min-width: 0;
  max-width: 100%;
}
.TitleColouring { color: var(--primary-color); }
.MembersGetMoreUnderlined {
  display: inline-block;
  margin: 0.75em auto;
  padding: 0.5em 0.25em;
  font-size: 1.1em;
  font-weight: 600;
  font-family: inherit;
  color: var(--text-color);
  background: transparent;
  border: none;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
.GuestLanding {
  width: 100%;
  margin-bottom: 1rem;
  display: flex;
  justify-content: center;
}
.GuestLanding-intro {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
  margin: 0;
  text-align: left;
}
.GuestLanding-heroBrand {
  width: 100%;
  display: flow-root;
}
.GuestLanding-heroVisual {
  float: left;
  width: 50%;
  max-width: 50%;
  margin: 0 1rem 0.35rem 0;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
}
.GuestLanding-title {
  font-size: clamp(1.35rem, 3vw, 2rem);
  font-weight: 700;
  line-height: 1.25;
  margin: 0 0 0.35rem;
  color: var(--text-color);
}
.GuestLanding-headline {
  font-size: clamp(1.05rem, 2.6vw, 1.35rem);
  font-weight: 600;
  line-height: 1.3;
  margin: 0 0 0.55rem;
  color: var(--primary-color);
}
.GuestLanding-headlineLines { display: block; }
.GuestLanding-headlineLine {
  display: inline;
  opacity: 0.3;
  transition: opacity 0.55s ease;
}
.GuestLanding-headlineLine.is-active { opacity: 1; }
.GuestLanding-subheadline {
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--faint-text);
  line-height: 1.45;
  margin: 0;
  max-width: 36em;
}
.GuestLanding-heroBrand .GuestLanding-subheadline {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.55;
  max-width: none;
}
.GuestLanding-heroBrand .GuestLanding-title {
  margin: 0 0 0.45rem;
  font-size: clamp(1.3rem, 4.2vw, 2rem);
  line-height: 1.2;
}
.GuestLanding-fixturesStatus {
  margin: 0.35rem 0 0;
  font-size: 0.8125rem;
  font-weight: 400;
  line-height: 1.4;
  color: var(--faint-text);
  min-height: 1.25em;
}
.GuestLanding-introToday {
  margin: 0.65rem 0 0;
  padding-top: 0.65rem;
  border-top: 1px solid var(--third-background-color);
}
.GuestLanding-todayList {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.15rem;
}
.GuestLanding-introToday a {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.75rem;
  padding: 0.2rem 0;
  color: var(--text-color);
  font-size: 0.875rem;
  font-weight: 400;
  text-decoration: none;
}
.GuestLanding-todayTopic {
  font-weight: 600;
}
.GuestLanding-todayStat {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--primary-color);
}
.GuestLanding-aboutFine {
  font-size: 0.875rem;
  color: var(--faint-text);
  margin-bottom: 0;
}
.GuestLanding-today {
  display: grid;
  gap: 0.45rem;
  margin-top: 1rem;
  text-align: left;
}
.GuestLanding-today a {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: baseline;
  color: var(--text-color);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.92rem;
}
.GuestLanding-today strong {
  font-variant-numeric: tabular-nums;
  color: var(--primary-color);
  font-weight: 600;
  text-align: right;
}
.GuestLanding-cards {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  grid-template-rows: auto auto auto;
  gap: 1rem;
  align-items: stretch;
  margin-top: 1em;
}
.GuestLanding-card {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  background: transparent;
  border-radius: 10px;
  padding: 1rem;
  box-sizing: border-box;
}
.GuestLanding-visual {
  grid-column: 1;
  grid-row: 1;
  justify-content: center;
  align-items: center;
  padding: 0.85rem;
}
.GuestLanding-introCard {
  grid-column: 2;
  grid-row: 1;
  justify-content: center;
  align-items: flex-start;
  padding: 1rem 1.15rem 1rem 0;
}
.GuestLanding-introCard .GuestLanding-intro {
  align-items: flex-start;
  text-align: left;
}
.GuestLanding-auth {
  grid-column: 1 / -1;
  grid-row: 2;
  justify-content: center;
  align-items: center;
  padding: 0 1.15rem;
  min-height: 14rem;
}
.GuestLanding-auth--top {
  width: 100%;
  max-width: 42em;
  margin: 0.35rem auto 0.5rem;
  box-sizing: border-box;
}
.GuestLanding-authSkeleton {
  width: 100%;
  max-width: 28em;
  min-height: 14rem;
  margin: 0 auto;
  border-radius: 8px;
  background: var(--third-background-color);
  opacity: 0.5;
}
.GuestLanding-about {
  grid-column: 1 / -1;
  grid-row: 4;
  text-align: left;
  align-items: stretch;
  justify-content: center;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
}
.GuestLanding-cards {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  grid-template-rows: auto auto auto;
  gap: 1rem;
  align-items: stretch;
  margin-top: 1em;
}
.GuestLanding-cards--afterApp {
  grid-template-columns: minmax(0, 1fr);
  justify-items: stretch;
  width: 100%;
  max-width: var(--content-max-width);
  margin-left: auto;
  margin-right: auto;
  padding-left: 1.5em;
  padding-right: 1.5em;
  box-sizing: border-box;
}
.GuestLanding-cards--afterApp .GuestLanding-about {
  grid-row: 1;
  grid-column: 1 / -1;
  width: 100%;
}
.GuestLanding-hub {
  width: 100%;
  max-width: none;
  margin: 0 auto;
}
.GuestLanding-hubBand {
  width: 100%;
}
.GuestLanding-hubBand + .GuestLanding-hubBand {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--third-background-color);
}
.GuestLanding-hubBand--primary {
  border-top: 0;
  padding-top: 0;
}
.GuestLanding-hubBand--quiet .GuestLanding-hubBandTitle {
  color: var(--faint-text);
}
.GuestLanding-hubTitle {
  margin: 0 0 1.25rem;
  font-size: clamp(1.2rem, 2.5vw, 1.5rem);
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-color);
  text-align: center;
}
.GuestLanding-hubBandTitle {
  margin: 0 0 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.35;
  color: var(--primary-color);
}
.GuestLanding-hubGrid {
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 720px) {
  .GuestLanding-hubGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
  }
}
@media (min-width: 1100px) {
  .GuestLanding-hubGrid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }
}
.GuestLanding-hubGridItem {
  margin: 0;
  min-width: 0;
}
.GuestLanding-hubTile {
  display: block;
  height: 100%;
  box-sizing: border-box;
  padding: 0.85rem 1rem;
  text-decoration: none;
  color: var(--text-color);
  background-color: var(--alternate-background-color);
  border: 1px solid var(--third-background-color);
  border-radius: 10px;
}
.GuestLanding-hubTileTitle {
  display: block;
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.35;
}
.GuestLanding-hubTileHook {
  display: block;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.45;
  color: var(--faint-text);
}
.GuestLanding-laptop {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.GuestLanding-heroBrand .GuestLanding-laptop {
  width: 100%;
  max-width: 100%;
}
.GuestLanding-laptopLid,
.GuestLanding-laptopBase {
  box-shadow: none;
}
.GuestLanding-laptop--hero .GuestLanding-laptopLid {
  padding: 5px 5px 4px;
  border-radius: 8px 8px 2px 2px;
}
.GuestLanding-laptop--hero .GuestLanding-laptopBase {
  width: 100%;
  max-width: 100%;
  height: 7px;
  margin-left: auto;
  margin-right: auto;
  border-radius: 0 0 8px 8px;
}
.GuestLanding-laptopLid {
  width: 100%;
  padding: 10px 10px 8px;
  background: var(--third-background-color);
  border: 2px solid var(--button-border-color);
  border-radius: 10px 10px 2px 2px;
  box-sizing: border-box;
}
.GuestLanding-laptopScreen {
  overflow: hidden;
  border-radius: 4px;
  background: #000;
  border: 1px solid var(--button-border-color);
}
.GuestLanding-laptopBase {
  width: 108%;
  height: 12px;
  margin-top: -2px;
  background: var(--third-background-color);
  border: 2px solid var(--button-border-color);
  border-top: 1px solid var(--button-border-color);
  border-radius: 0 0 12px 12px;
  box-sizing: border-box;
}
.GuestLanding-screenshot {
  display: block;
  width: 100%;
  height: auto;
}
.GuestLanding-aboutTitle {
  width: 100%;
  max-width: 42em;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text-color);
  margin: 0 auto 0.75rem;
  line-height: 1.35;
}
.GuestLanding-about p + .GuestLanding-aboutTitle {
  margin-top: 1.25rem;
}
.GuestLanding-about p a {
  padding: 0;
  text-decoration: underline;
}
.GuestLanding-about p {
  font-size: 0.9rem;
  font-weight: 400;
  color: var(--faint-text);
  line-height: 1.5;
  margin: 0 auto 0.5rem;
  max-width: 42em;
}
.SshSidebar,
.SshPageShell__balance,
.MobileNavOverlay { display: none; }
.SitePageLayout {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - var(--header-height));
  width: 100%;
}
h1 {
  font-weight: 600;
  color: var(--text-color);
}
.StaticPage {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
  line-height: 1.6;
}
.StaticPage h1 { margin-bottom: 1rem; }
.HomeLink {
  display: inline-block;
  margin: 0 0 1rem;
  color: var(--text-color);
}
.Footer {
  margin-top: auto;
  padding: 1.5em 1em 2em;
  line-height: 1.6;
  font-size: 0.95em;
  text-align: center;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}
.Footer-navList {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75em 1.25em;
  list-style: none;
  margin: 0 0 1em;
  margin-top: 4rem;
  padding: 0;
}
.Footer a {
  color: var(--accent-color);
  text-decoration: none;
}
.Footer-copy {
  margin: 0;
  opacity: 0.75;
  font-size: 0.9em;
}
.Footer-legalList {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75em 1.25em;
  list-style: none;
  margin: 0 0 1em;
  padding: 0;
  font-size: 0.9em;
}
.Footer-competitions {
  margin-bottom: 1rem;
}
.Footer-competitionsLabel {
  margin: 0 0 0.4rem;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.65;
  text-align: center;
}
.Footer-competitionsList {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.2rem 1rem;
  list-style: none;
  margin: 0 auto 1rem;
  padding: 0;
  max-width: 48rem;
  font-size: 0.7rem;
  line-height: 1.35;
  text-align: center;
}
.Footer-competitionsList li {
  min-width: 0;
}
.Footer-competitionsList a {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 24px;
  padding: 2px 0;
  color: var(--accent-color);
  text-decoration: none;
  text-align: center;
}
.FixturePage-footerAd {
  width: 100%;
  margin: 1.5rem auto;
  max-width: var(--content-max-width, 1400px);
  padding: 0 1rem;
  min-height: 280px;
  box-sizing: border-box;
}
.AdSenseUnit--multiplex {
  min-height: 280px;
}
@media (max-width: 700px) {
  .GuestLanding-cards {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
  }
  .GuestLanding-introCard {
    display: contents;
  }
  .GuestLanding-hero {
    grid-column: 1;
    grid-row: 1;
    padding: 0.75rem 0.85rem 0.35rem;
    box-sizing: border-box;
  }
  .GuestLanding-cards {
    gap: 0.5rem;
  }
  .GuestLanding-heroBrand .GuestLanding-title {
    font-size: clamp(1.12rem, 4.6vw, 1.28rem);
    line-height: 1.22;
  }
  .GuestLanding-heroBrand .GuestLanding-subheadline {
    font-size: 0.875rem;
    line-height: 1.45;
  }
  .GuestLanding-heroVisual {
    margin: 0 0.5rem 0 0;
  }
  .GuestLanding-auth {
    grid-column: 1;
    grid-row: 2;
    min-height: 14rem;
    padding: 0 0.85rem 0.65rem;
  }
  .GuestLanding-about {
    grid-column: 1;
    grid-row: 4;
  }
  .GuestLanding-cards--afterApp .GuestLanding-about { grid-row: 1; grid-column: 1 / -1; width: 100%; }
}
@media (max-width: 1024px) {
  .GuestLanding-laptopLid { padding: 6px 6px 5px; border-radius: 8px 8px 2px 2px; }
  .GuestLanding-laptopBase { width: 110%; height: 8px; border-radius: 0 0 8px 8px; }
  .GuestLanding-title { font-size: 1.2rem; }
  .GuestLanding-subheadline { font-size: 0.8rem; }
  .GuestLanding-aboutTitle { font-size: 1.1rem; }
}
@media (max-width: 460px) {
  .GuestLanding-laptopLid { padding: 4px 4px 3px; }
  .GuestLanding-laptopBase { height: 6px; }
  .GuestLanding-title { font-size: 1.3rem; }
  .GuestLanding-card { padding: 0.65rem 0.75rem; }
  .GuestLanding-about p { font-size: 0.8rem; }
}
@media (max-width: 1800px) {
  body > #__next {
    font-size: 0.95em;
    padding-left: var(--content-padding-x);
    padding-right: var(--content-padding-x);
  }
}
@media (max-width: 1200px) {
  body > #__next {
    font-size: 0.85em;
    max-width: 100%;
    padding-left: 1.25em;
    padding-right: 1.25em;
  }
}
@media (max-width: 800px) {
  body > #__next {
    font-size: 0.85em;
    max-width: 100%;
    padding-left: 1em;
    padding-right: 1em;
  }
}
@media (max-width: 600px) {
  body > #__next {
    font-size: 2.55vw;
    max-width: 100%;
    padding-left: 0.75em;
    padding-right: 0.75em;
  }
}
@media (max-width: 460px) {
  body > #__next {
    font-size: 2.55vw;
    max-width: 100%;
    padding-left: 0.5em;
    padding-right: 0.5em;
  }
}
@media (min-width: 640px) {
  .WC26Banner__copy {
    flex-direction: row;
    align-items: baseline;
    gap: 0.45em;
  }
  .WC26Banner__label--short { display: none; }
  .WC26Banner__label--long { display: inline; }
  .WC26Banner__cta { display: inline-flex; }
}
.HomepageBoardSlot {
  position: relative;
  width: 100%;
  min-height: var(--fixture-board-reserve-min, 0px);
  box-sizing: border-box;
}
.FirstScreenFixtureSkeleton {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  min-height: 0;
  box-sizing: border-box;
  pointer-events: none;
}
.FirstScreenFixtureSkeleton--hidden { visibility: hidden; }
.GuestLandingReveal:not(.GuestLandingReveal--ready) {
  height: 0;
  overflow: hidden;
}
.GuestLandingReveal:not(.GuestLandingReveal--ready) .GuestLanding {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.GuestLandingReveal--ready .GuestLanding { min-height: 1180px; }
@media (min-width: 720px) {
  .GuestLandingReveal--ready .GuestLanding { min-height: 920px; }
}
@media (min-width: 1100px) {
  .GuestLandingReveal--ready .GuestLanding { min-height: 720px; }
}
.FirstScreenFixtureSkeleton-chrome {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.55rem;
  min-height: 15.5rem;
  padding: 0.15rem 0 0.65rem;
  box-sizing: border-box;
}
.FirstScreenFixtureSkeleton-chromeBar {
  display: block;
  width: min(36em, 94%);
  border-radius: 8px;
  background: var(--alternate-background-color);
  border: 1px solid var(--third-background-color);
  opacity: 0.85;
  box-sizing: border-box;
}
.FirstScreenFixtureSkeleton-chromeBar--freeTier { height: 4.5rem; }
.FirstScreenFixtureSkeleton-chromeBar--dates {
  height: 3.25rem;
  width: min(20rem, 100%);
}
.FirstScreenFixtureSkeleton-chromeBar--options {
  height: 2.75rem;
  width: min(10rem, 55%);
  opacity: 0.65;
}
.FirstScreenFixtureSkeleton-list,
.FirstScreenFixtureSkeleton-rows {
  list-style: none;
  margin: 0;
  padding: 0;
}
.FirstScreenFixtureSkeleton-group { list-style: none; margin: 0; padding: 0; }
.FirstScreenFixtureSkeleton-league {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin: 1.5em 0 0;
  padding: 0.75em 0;
  min-height: 1em;
  border-radius: 6px;
  background-color: var(--accent-color);
  opacity: 0.32;
  box-sizing: border-box;
}
.FirstScreenFixtureSkeleton-row {
  display: block;
  width: 100%;
  min-height: 9.75rem;
  margin: 0;
  padding: 1em 0;
  border-radius: 6px;
  background: var(--alternate-background-color);
  border: 1px solid var(--third-background-color);
  opacity: 0.72;
  box-sizing: border-box;
}
.FixtureContainer.FixtureContainer--reserving.FixtureContainer--homepageShell {
  min-height: var(--fixture-list-reserve-min, 28em);
}
.DeferredApp-placeholder {
  width: 100%;
  min-height: 14rem;
  box-sizing: border-box;
}
`;

export default GUEST_LANDING_CRITICAL_CSS;
