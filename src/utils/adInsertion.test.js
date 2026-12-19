import { getFixturesIndexListAdSlotIndex, getListAdSlotIndex } from "./adInsertion";

it("limits long lists to four well-spaced ads", () => {
  const positions = Array.from({ length: 50 }, (_, index) => index)
    .filter((index) => getListAdSlotIndex(index, 50) != null);
  expect(positions).toEqual([4, 14, 24, 34]);
});

it("keeps short lists ad-free and never places a feed ad after the final item", () => {
  expect(getListAdSlotIndex(3, 4)).toBeNull();
  expect(getListAdSlotIndex(4, 5)).toBeNull();
  expect(getListAdSlotIndex(14, 15)).toBeNull();
  expect(getListAdSlotIndex(4, 6)).toBe(0);
});

it("inserts upcoming-fixtures list ads every 20 fixtures", () => {
  const positions = Array.from({ length: 100 }, (_, index) => index).filter(
    (index) => getFixturesIndexListAdSlotIndex(index, 100) != null
  );
  expect(positions).toEqual([19, 39, 59, 79]);
});

it("never places an upcoming-fixtures list ad after the final fixture", () => {
  expect(getFixturesIndexListAdSlotIndex(19, 20)).toBeNull();
  expect(getFixturesIndexListAdSlotIndex(19, 21)).toBe(0);
});
