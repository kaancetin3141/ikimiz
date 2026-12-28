import { expect, test } from "bun:test";
import { destiny, TAROT, YEAR_2027 } from "@/lib/content/fal";
import { TESTS, testResult } from "@/lib/content/tests";
import { type PageData, viewPage } from "@/lib/shared-page";
import { stepSurprise, type SurpriseRow, viewSurprise } from "@/lib/surprise";

const row = (data: object): SurpriseRow => ({ id: "1", fromId: "a", kind: "", data: JSON.stringify(data), progress: "[]", startKey: "2026-12-28" });

test("kavanoz: günde bir not, açılmayan not partnere gitmez", () => {
  const r = row({ kind: "kavanoz", notes: ["bir", "iki", "gizli3", "g4", "g5", "g6", "g7"] });
  r.progress = stepSurprise(r, "2026-12-28", 0, null)!;
  expect(stepSurprise(r, "2026-12-28", 0, null)).toBeNull();
  r.progress = stepSurprise(r, "2027-01-02", 0, null)!;
  const v = JSON.stringify(viewSurprise(r, "b", "2027-01-02"));
  expect(v).toContain("iki");
  expect(v).not.toContain("gizli3");
});

test("hatıra: sonraki fotoğraf ve yanlış cevabın notu gizli kalır", () => {
  const item = (n: number) => ({ photo: `foto${n}`, q: { q: "s", o: ["x", "y"], a: 0 }, note: `not${n}` });
  const r = row({ kind: "hatira", items: [item(1), item(2), item(3)] });
  r.progress = stepSurprise(r, "x", 0, 1)!;
  expect(stepSurprise(r, "x", 0, 1)).toBeNull(); // aynı cevap iki kez işlenmez
  const v = JSON.stringify(viewSurprise(r, "b", "x"));
  expect(v).not.toContain("not1");
  expect(v).toContain("foto2");
  expect(v).not.toContain("foto3");
  expect(JSON.stringify(viewSurprise(r, "b", "x", true))).not.toContain("foto");
});

test("paylaşılan sayfalarda gizli bilgi ziyaretçiye gitmez", () => {
  const e = (author: string, d: object) => ({ id: author, author, data: JSON.stringify(d) });
  const quiz: PageData = { kind: "test", title: "t", questions: [{ q: "s", o: ["x", "y"], a: 1 }] };
  expect(JSON.stringify(viewPage(quiz, [], false))).not.toContain('"a"');
  const cake: PageData = { kind: "pasta", name: "Ali", note: "", base: 0, cream: 0, top: 0 };
  expect(JSON.stringify(viewPage(cake, [e("Can", { note: "gizli" })], false))).not.toContain("gizli");
  expect(JSON.stringify(viewPage(cake, [e("Can", { note: "gizli" })], true))).toContain("gizli");
  const year: PageData = { kind: "yil", name: "Ali", year: 2026 };
  const y = (a: string) => e(a, { type: 0, award: 0, word: "kelime", note: "" });
  expect(viewPage(year, [y("a"), y("b")], true)).toMatchObject({ entries: null, count: 2 });
  expect(JSON.stringify(viewPage(year, [y("a"), y("b"), y("c")], false))).not.toContain("kelime");
  const best: PageData = { kind: "enler", title: "t", people: ["A", "B", "C"], awards: ["1", "2", "3", "4", "5"] };
  const vote = (a: string) => e(a, { votes: [1, 1, 1, 1, 0] });
  expect(viewPage(best, [vote("A"), vote("B")], true)).toMatchObject({ results: null });
  const done = viewPage(best, [vote("A"), vote("B"), vote("C")], false);
  expect(done.kind === "enler" && done.results![0]).toEqual({ award: "1", votes: 3, winners: ["B"] });
});

test("içerik bütün: 78 tarot kartı, 12 burç, her testin her cevabı sonuç verir", () => {
  expect(TAROT.length).toBe(78);
  expect(new Set(TAROT.map((t) => t.name)).size).toBe(78);
  expect(Object.keys(YEAR_2027).length).toBe(12);
  for (const t of TESTS) {
    const width = t.kind === "olcek" ? 4 : t.kind === "tip" ? t.types.length : 4;
    if (t.kind !== "olcek") t.items.forEach((q) => expect(q.o.length).toBe(width));
    for (let k = 0; k < width; k++) expect(testResult(t, t.items.map(() => k)).title).toBeTruthy();
  }
});

test("kader matrisi sayıları 1-22 arasında", () => {
  expect(destiny("1990-12-29")).toEqual({ a: 11, b: 12, c: 19, d: 6, center: 12, ab: 5, bc: 4, cd: 7, da: 17 });
  for (const v of Object.values(destiny("1999-09-09"))) expect(v >= 1 && v <= 22).toBe(true);
});
