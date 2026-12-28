import { expect, test } from "bun:test";
import { entriesByDay, monthGrid, type CalendarSources } from "./calendar";
import { isDayKey } from "./day";

const src = (o: Partial<CalendarSources>): CalendarSources => ({
  events: [], days: [], meeting: null, doneDates: [], memories: [], dateTitle: (id) => id, ...o,
});
const event = (dayKey: string, o = {}) => ({ id: "e", title: "Sinema", dayKey, time: null, note: null, weekly: false, createdById: "u", ...o });
const yearly = (y: number, m: number, d: number, repeats = true) => ({
  id: "g", title: "Yıldönümü", date: new Date(y, m, d, 12).toISOString(), icon: "kalp", note: null, repeats,
});
const keys = (o: Partial<CalendarSources>, from: string, to: string) => [...entriesByDay(src(o), from, to).keys()].sort();

test("ay ızgarası pazartesi başlar, tam haftalardan oluşur", () => {
  const g = monthGrid(2026, 11); // 1 Aralık 2026 salı
  expect(g[0]).toBe("2026-11-30");
  expect(g.at(-1)).toBe("2027-01-03");
  expect(g).toHaveLength(35);
  expect(monthGrid(2027, 1)).toHaveLength(28); // pazartesi başlayan 28 günlük şubat
});
test("haftalık plan aralıktan önce başlasa da doğru günlere düşer, başlangıçtan önce çıkmaz", () => {
  const events = [event("2026-11-04", { weekly: true })]; // çarşamba
  expect(keys({ events }, "2026-12-01", "2026-12-31")).toEqual(["2026-12-02", "2026-12-09", "2026-12-16", "2026-12-23", "2026-12-30"]);
  expect(keys({ events }, "2026-10-01", "2026-11-10")).toEqual(["2026-11-04"]);
  expect(keys({ events }, "2026-12-02", "2026-12-02")).toEqual(["2026-12-02"]);
});
test("yıllık gün yıl sınırını geçen aralıkta bulunur; eklendiği yıldan önce görünmez", () => {
  expect(keys({ days: [yearly(2020, 0, 2)] }, "2026-12-28", "2027-01-10")).toEqual(["2027-01-02"]);
  expect(keys({ days: [yearly(2027, 5, 1)] }, "2026-01-01", "2026-12-31")).toEqual([]);
  expect(keys({ days: [yearly(2025, 5, 1, false)] }, "2026-06-01", "2026-06-01")).toEqual([]);
  expect(keys({ days: [yearly(2024, 1, 29)] }, "2026-02-20", "2026-03-05")).toEqual(["2026-03-01"]);
});
test("gün içinde saatsizler önce, sonra saat sırası", () => {
  const events = [event("2026-12-28", { id: "a", title: "Akşam", time: "20:00" }), event("2026-12-28", { id: "b", title: "Sabah", time: "09:30" }), event("2026-12-28", { id: "c", title: "Tüm gün" })];
  const list = entriesByDay(src({ events }), "2026-12-28", "2026-12-28").get("2026-12-28")!;
  expect(list.map((e) => e.title)).toEqual(["Tüm gün", "Sabah", "Akşam"]);
});
test("olmayan tarih reddedilir", () => {
  expect(isDayKey("2026-02-28")).toBe(true);
  for (const bad of ["2026-02-30", "2026-13-01", "28.12.2026", "2026-1-1", ""]) expect(isDayKey(bad)).toBe(false);
});
