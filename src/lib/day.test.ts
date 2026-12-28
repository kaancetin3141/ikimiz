import { expect, test } from "bun:test";
import { currentStreak, dayKeyOf, lastDays, longestStreak, shiftDay } from "./day";

test("gün Türkiye saatiyle değişir", () => {
  expect(dayKeyOf(new Date("2026-06-01T20:59:00Z"))).toBe("2026-06-01");
  expect(dayKeyOf(new Date("2026-06-01T21:00:00Z"))).toBe("2026-06-02");
});
test("son günler yıl sınırını geçer", () => {
  expect(lastDays(3, new Date("2027-01-01T12:00:00Z"))).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
});
test("seri 8 günde takılmaz", () => {
  const today = "2026-06-30";
  const days = new Set(Array.from({ length: 20 }, (_, i) => shiftDay(today, -i)));
  expect(currentStreak(days, today)).toBe(20);
  days.delete(today); // bugün henüz yazmadı: seri bozulmaz
  expect(currentStreak(days, today)).toBe(19);
  days.delete(shiftDay(today, -1));
  expect(currentStreak(days, today)).toBe(0);
  expect(longestStreak(days)).toBe(18);
});
