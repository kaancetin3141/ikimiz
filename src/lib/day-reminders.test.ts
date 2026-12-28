import { expect, test } from "bun:test";
import { dueReminders, type ReminderDay } from "./day-reminders";

const day = (date: string, o: Partial<ReminderDay> = {}): ReminderDay => ({
  id: "d",
  title: "Yıldönümü",
  date: new Date(`${date}T12:00:00+03:00`),
  repeats: true,
  createdAt: new Date("2025-01-01T12:00:00Z"),
  ...o,
});
const bodies = (d: ReminderDay, today: string) => dueReminders([d], today).map((r) => r.body);

test("7 gün, 1 gün kala ve günü gelince hatırlatır, arada susar", () => {
  const d = day("2020-06-15");
  expect(bodies(d, "2026-06-08")).toEqual(["7 gün kaldı: Yıldönümü"]);
  expect(bodies(d, "2026-06-10")).toEqual([]);
  expect(bodies(d, "2026-06-14")).toEqual(["Yarın: Yıldönümü"]);
  expect(bodies(d, "2026-06-15")).toEqual(["Bugün: Yıldönümü"]);
  expect(bodies(d, "2026-06-16")).toEqual([]);
});
test("yıl sınırını geçer", () => {
  expect(bodies(day("2020-01-03"), "2026-12-27")).toEqual(["7 gün kaldı: Yıldönümü"]);
});
test("tekrarlamayan gün yalnızca kendi yılında hatırlatılır", () => {
  expect(bodies(day("2025-06-15", { repeats: false }), "2026-06-15")).toEqual([]);
  expect(bodies(day("2026-06-15", { repeats: false }), "2026-06-15")).toHaveLength(1);
});
test("29 Şubat artık olmayan yılda 1 Mart'ta", () => {
  expect(bodies(day("2024-02-29"), "2026-03-01")).toHaveLength(1);
  expect(bodies(day("2024-02-29"), "2028-02-29")).toHaveLength(1);
  expect(bodies(day("2024-02-29"), "2028-03-01")).toEqual([]);
});
test("bugün eklenen gün hemen bildirilmez", () => {
  expect(bodies(day("2026-06-16", { createdAt: new Date("2026-06-15T09:00:00Z") }), "2026-06-15")).toEqual([]);
});
