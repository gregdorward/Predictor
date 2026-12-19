/** When to insert in-feed ad rows in long lists (homepage fixture list). */

export const LIST_AD_CONFIG = {
  firstAfterIndex: 4,
  interval: 10,
  maxPerList: 4,
};

/** Upcoming fixtures index (`/fixtures/`) — horizontal display every N rows. */
export const FIXTURES_INDEX_LIST_AD_CONFIG = {
  firstAfterIndex: 19,
  interval: 20,
  maxPerList: 10,
};

function getListAdSlotIndexForConfig(itemIndex, itemCount, config) {
  if (itemIndex >= itemCount - 1) return null;
  const { firstAfterIndex, interval, maxPerList } = config;
  if (itemIndex < firstAfterIndex) return null;
  if ((itemIndex - firstAfterIndex) % interval !== 0) return null;
  const slotIndex = Math.floor((itemIndex - firstAfterIndex) / interval);
  if (slotIndex >= maxPerList) return null;
  return slotIndex;
}

export function getListAdSlotIndex(itemIndex, itemCount) {
  return getListAdSlotIndexForConfig(itemIndex, itemCount, LIST_AD_CONFIG);
}

export function getFixturesIndexListAdSlotIndex(itemIndex, itemCount) {
  return getListAdSlotIndexForConfig(
    itemIndex,
    itemCount,
    FIXTURES_INDEX_LIST_AD_CONFIG
  );
}
