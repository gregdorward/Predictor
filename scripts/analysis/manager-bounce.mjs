/**
 * Does the new manager bounce exist?
 *
 * Reads completed fixtures from scripts/output/backtest-cache (no API calls).
 * A coach ID change is a managerial change. A stint under 14 days before the
 * next coach is a caretaker, and the appointment after that is the one that
 * counts. A to B and back to A is dropped.
 *
 * Output: scripts/output/manager-bounce/summary.json, changes-raw.csv,
 * changes-effective.csv, episodes-flagged.csv, report.txt
 */

import { createRequire } from "module";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const { analyzeFixtures, buildReport, toCsv } = require("./managerBounceLogic.cjs");

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE_DIR = resolve(ROOT, "scripts/output/backtest-cache");
const OUT_DIR = resolve(ROOT, "scripts/output/manager-bounce");

function loadFixtures() {
  const files = readdirSync(CACHE_DIR).filter(
    (name) => name.startsWith("matches-") && name.endsWith(".json")
  );
  const fixtures = [];
  for (const file of files) {
    const json = JSON.parse(readFileSync(resolve(CACHE_DIR, file), "utf8"));
    const rows = Array.isArray(json) ? json : json.data || [];
    for (const row of rows) fixtures.push(row);
  }
  return { files, fixtures };
}

function main() {
  const loaded = loadFixtures();
  const summary = analyzeFixtures(loaded.fixtures);
  summary.files = loaded.files.length;

  const { rawRows, effectiveRows, flaggedRows, ...publicSummary } = summary;
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(resolve(OUT_DIR, "summary.json"), `${JSON.stringify(publicSummary, null, 2)}\n`);
  writeFileSync(resolve(OUT_DIR, "changes-raw.csv"), toCsv(rawRows));
  writeFileSync(resolve(OUT_DIR, "changes-effective.csv"), toCsv(effectiveRows));
  writeFileSync(resolve(OUT_DIR, "episodes-flagged.csv"), toCsv(flaggedRows));
  writeFileSync(resolve(OUT_DIR, "report.txt"), buildReport(publicSummary));
  process.stdout.write(buildReport(publicSummary));
}

main();
