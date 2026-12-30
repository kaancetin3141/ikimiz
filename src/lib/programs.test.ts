import { expect, test } from "bun:test";
import { ART } from "./art/art";
import { PROGRAMS } from "./content/programs";
import { programDayKey, programPickKey, programState, programSummary } from "./programs";

const P = PROGRAMS[0];
const mark = (i: number, who: string, at: string) => ({ challengeKey: programDayKey(P.key, i), doneById: who, doneAt: `${at}T18:00:00Z` });
const statuses = (d: ReturnType<typeof mark>[], today: string) => programState(P, d, "ben", today).days.slice(0, 3).map((x) => x.status);

test("ilk gün açık, sonraki gün ikiniz de bitirince ertesi gün açılır", () => {
  expect(statuses([], "2026-12-29")).toEqual(["acik", "kilitli", "kilitli"]);
  expect(statuses([mark(0, "ben", "2026-12-29")], "2026-12-30")).toEqual(["acik", "kilitli", "kilitli"]);
  const both = [mark(0, "ben", "2026-12-28"), mark(0, "o", "2026-12-29")];
  expect(statuses(both, "2026-12-29")).toEqual(["acik", "yarin", "kilitli"]);
  expect(statuses(both, "2026-12-30")).toEqual(["acik", "acik", "kilitli"]);
});

test("gün Türkiye saatiyle döner", () => {
  const late = ["ben", "o"].map((w) => ({ ...mark(0, w, "x"), doneAt: "2026-12-29T21:30:00Z" })); // 30 Aralık 00:30
  expect(statuses(late, "2026-12-30")[1]).toBe("yarin");
  expect(statuses(late, "2026-12-31")[1]).toBe("acik");
});

test("bitiş, yalnız iki tarafın da işaretlediği günlerle olur", () => {
  const all = P.days.flatMap((_, i) => [mark(i, "ben", "2026-12-01"), mark(i, "o", "2026-12-01")]);
  expect(programState(P, all, "ben", "2026-12-29").finished).toBe(true);
  expect(programState(P, all.slice(0, -1), "ben", "2026-12-29")).toMatchObject({ finished: false, started: true, completed: P.days.length - 1 });
});

test("özet: tarih aralığı, aynı gün bitenler ve ikiniz seçince açılan günler", () => {
  const all = P.days.flatMap((_, i) => [mark(i, "ben", `2026-12-0${i + 1}`), mark(i, "o", `2026-12-0${i === 2 ? 9 : i + 1}`)]);
  const pick = (i: number, who: string, at: string) => ({ challengeKey: programPickKey(P.key, i), doneById: who, doneAt: at });
  expect(programSummary(P, all.slice(0, -1), "ben")).toBeNull();
  expect(programSummary(P, all, "ben")).toEqual({
    first: "2026-12-01", last: "2026-12-09", sameDay: P.days.length - 1, myPick: null, partnerPicked: false, partnerPick: null,
  });
  const partnerFirst = [...all, pick(3, "o", "2026-12-10T10:00:00Z")];
  expect(programSummary(P, partnerFirst, "ben")).toMatchObject({ myPick: null, partnerPicked: true, partnerPick: null });
  const both = [...partnerFirst, pick(0, "ben", "2026-12-10T10:00:00Z"), pick(1, "ben", "2026-12-10T11:00:00Z")];
  expect(programSummary(P, both, "ben")).toMatchObject({ myPick: 1, partnerPick: 3 });
  // Seçimler programın ilerlemesini etkilemez
  expect(programState(P, both, "ben", "2026-12-29").completed).toBe(P.days.length);
  expect(programState(P, [pick(0, "ben", "2026-12-10T10:00:00Z")], "ben", "2026-12-29").started).toBe(false);
});

test("anahtarlar benzersiz, görseller çizim setinde var, metinler dolu", () => {
  expect(new Set(PROGRAMS.map((p) => p.key)).size).toBe(PROGRAMS.length);
  for (const p of PROGRAMS) {
    expect(ART[p.art]).toContain("<");
    for (const d of p.days) expect(d.title && d.task && d.talk.endsWith("?")).toBeTruthy();
  }
});
