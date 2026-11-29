import { DATASET_LICENSE_URL, SITE_URL } from "./pageMetaConfig";

const PAGE_URL = `${SITE_URL}/highest-scoring-leagues/`;

export function buildHighestScoringLeaguesJsonLd({
  highCount = 0,
  lowCount = 0,
  dataAsOf = null,
} = {}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        "@id": `${PAGE_URL}#dataset`,
        name: "Highest and lowest scoring football leagues 2026/27",
        description: `Goals per match for ${highCount} higher-scoring leagues and ${lowCount} lower-scoring leagues in the current season. Highest scoring means the most goals per match. Lowest scoring means the fewest goals per match. The page links to the methodology.`,
        url: PAGE_URL,
        isAccessibleForFree: true,
        license: DATASET_LICENSE_URL,
        creator: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Soccer Stats Hub",
          url: SITE_URL,
        },
        temporalCoverage: "2026/2027",
        dateModified: dataAsOf || undefined,
        variableMeasured: [
          "Goals per match",
          "Over 2.5 goals",
          "Under 2.5 goals",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Highest and lowest scoring leagues",
            item: PAGE_URL,
          },
        ],
      },
    ],
  };
}
