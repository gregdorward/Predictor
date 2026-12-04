import {
  COMPARISON_LOW_SAMPLE_MATCHES,
  formatMetricValue,
  getComparisonMetric,
} from "../seo/competitionOverviewData";
import { SITE_URL } from "../seo/pageMetaConfig";

export const LEAGUE_RANGE_POLE_SIZE = 4;

const COMPARE_PATH = "/competitions/compare/";

export function formatLeagueCompareDate(generatedAt) {
  if (!generatedAt) return null;
  const date = new Date(generatedAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function metricNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function compareNames(a, b) {
  return String(a?.name || "").localeCompare(String(b?.name || ""));
}

/**
 * High and low ends of one comparison column.
 * Leagues under the sample threshold, and leagues with no figure, stay out.
 * The two ends never share a league. Sort direction on the table does not
 * swap them: the high group is always the larger numbers.
 */
export function buildLeagueRangeCard(
  competitions,
  metricKey,
  { generatedAt, lowSampleMatches = COMPARISON_LOW_SAMPLE_MATCHES } = {}
) {
  const metric = getComparisonMetric(metricKey);
  if (!metric) {
    return { available: false, label: null, message: null };
  }

  const threshold = lowSampleMatches ?? COMPARISON_LOW_SAMPLE_MATCHES;
  const format = (value) => formatMetricValue(value, metric);

  const qualifying = (Array.isArray(competitions) ? competitions : [])
    .filter((row) => {
      if ((row?.played ?? 0) < threshold) return false;
      return metricNumber(row?.[metric.key]) !== null;
    })
    .sort((a, b) => {
      const diff = metricNumber(b[metric.key]) - metricNumber(a[metric.key]);
      if (diff !== 0) return diff;
      return compareNames(a, b);
    });

  const unavailable = {
    available: false,
    label: metric.label,
    metricKey: metric.key,
    message: `${metric.label} needs at least two leagues with ${threshold} or more matches and a recorded figure before this card can show a high and a low.`,
  };

  if (qualifying.length < 2) return unavailable;

  const pole = Math.min(LEAGUE_RANGE_POLE_SIZE, Math.floor(qualifying.length / 2));
  const highRows = qualifying.slice(0, pole);
  const lowRows = qualifying.slice(-pole).sort((a, b) => {
    const diff = metricNumber(a[metric.key]) - metricNumber(b[metric.key]);
    if (diff !== 0) return diff;
    return compareNames(a, b);
  });
  const middle = qualifying.slice(pole, qualifying.length - pole);

  const toEntry = (row) => ({
    slug: row.slug,
    name: row.name,
    valueLabel: format(row[metric.key]),
  });

  const highCutoff = highRows[highRows.length - 1][metric.key];
  const lowCutoff = lowRows[lowRows.length - 1][metric.key];
  const highLabel = format(highCutoff);
  const lowLabel = format(lowCutoff);

  const countAt = (label) =>
    qualifying.filter((row) => format(row[metric.key]) === label).length;
  const shownAt = (rows, label) => rows.filter((row) => format(row[metric.key]) === label).length;

  let gapLine;
  let tieLine = null;

  if (highLabel === lowLabel) {
    gapLine = `All ${qualifying.length} leagues are level at ${highLabel}.`;
  } else if (middle.length === 0) {
    gapLine = `Every league with ${threshold} or more matches is listed.`;
  } else {
    const highLevel = countAt(highLabel);
    const lowLevel = countAt(lowLabel);
    const highExtends = highLevel > shownAt(highRows, highLabel);
    const lowExtends = lowLevel > shownAt(lowRows, lowLabel);
    const subject =
      middle.length === 1 ? "1 other league sits" : `${middle.length} other leagues sit`;
    gapLine =
      highExtends || lowExtends
        ? `${subject} between these groups.`
        : `${subject} between ${lowLabel} and ${highLabel}.`;

    const notes = [];
    if (highExtends) notes.push(`${highLevel} leagues are level at ${highLabel}.`);
    if (lowExtends) notes.push(`${lowLevel} leagues are level at ${lowLabel}.`);
    tieLine = notes.length ? notes.join(" ") : null;
  }

  const updated = formatLeagueCompareDate(generatedAt);
  const countLabel = `${qualifying.length} leagues with ${threshold} or more matches.`;

  return {
    available: true,
    label: metric.label,
    metricKey: metric.key,
    high: highRows.map(toEntry),
    low: lowRows.map(toEntry),
    gapLine,
    tieLine,
    trustLine: updated ? `${countLabel} Data updated ${updated}.` : countLabel,
    filename: `all-leagues-compared-${metric.key}.png`,
    shareUrl: `${SITE_URL}${COMPARE_PATH}`,
    shareText: `Highest and lowest leagues by ${metric.label}. ${SITE_URL}${COMPARE_PATH}`,
  };
}
