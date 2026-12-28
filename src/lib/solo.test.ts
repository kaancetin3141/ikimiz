import { describe, expect, test } from "bun:test";
import { tombalaCard } from "@/components/ikimiz/games/group-games";
import { COMPARES, estimateScore, LETTER_ROUND, ROUND_LETTERS, TUNES } from "@/lib/content/solo-content";
import { newMetro, stepMetro, tapStation } from "@/lib/metro";
import { makeSudoku, peersOf } from "@/lib/sudoku";
import { rngOf } from "@/lib/seed";

test("sudoku: tek çözümlü ve kurallara uygun", () => {
  for (const clues of [40, 28]) {
    const { puzzle, solution } = makeSudoku(clues, rngOf(`s${clues}`));
    solution.forEach((v, i) => expect(peersOf(i).some((k) => solution[k] === v)).toBe(false));
    puzzle.forEach((v, i) => v && expect(v).toBe(solution[i]));
    expect(puzzle.filter(Boolean).length).toBeLessThan(clues + 4);
  }
});

test("tombala kartı: 15 sayı, her satırda 5, sütunlar kendi onluğunda", () => {
  const rng = rngOf("tombala");
  for (let n = 0; n < 50; n++) {
    const g = tombalaCard(rng);
    g.forEach((r) => expect(r.filter((x) => x !== null).length).toBe(5));
    const all = g.flat().filter((x) => x !== null);
    expect(new Set(all).size).toBe(15);
    g.forEach((r) => r.forEach((x, c) => x !== null && expect(Math.min(8, Math.floor(x / 10))).toBe(c)));
  }
});

test("göz kararı puanı sapma arttıkça düşer", () => {
  expect(estimateScore(100, 100)).toBe(100);
  expect(estimateScore(125, 100)).toBe(75);
  expect(estimateScore(50, 100)).toBe(35);
  expect(estimateScore(400, 100)).toBe(0);
  expect(estimateScore(0, 100)).toBe(0);
});

test("harf turu: 28 harf, her cevap kendi harfiyle başlar", () => {
  expect(ROUND_LETTERS.length).toBe(28);
  for (const l of ROUND_LETTERS) for (const [, a] of LETTER_ROUND[l]) expect(a.toLocaleUpperCase("tr-TR")[0]).toBe(l);
});

test("ezgiler geçerli notalardan oluşur, karşılaştırmalarda tekrar yok", () => {
  for (const t of TUNES) for (const n of t.notes.split(" ")) expect(n).toMatch(/^(R|[A-G]#?[3-6]):\d*\.?\d+$/);
  for (const c of COMPARES) expect(new Set(c.items.map((x) => x[0])).size).toBe(c.items.length);
});

describe("aktarma", () => {
  test("bağlanan hat yolcu taşır, bağlanmayan durak sonunda taşar", () => {
    const rng = rngOf("metro");
    const m = newMetro(rng);
    [0, 1, 2].forEach((i) => tapStation(m, 0, i));
    for (let i = 0; i < 600; i++) stepMetro(m, 0.1, rng);
    expect(m.done).toBeGreaterThan(5);
    for (let i = 0; i < 20000 && !m.over; i++) stepMetro(m, 0.1, rng);
    expect(m.over).toBe(true);
    expect(Number.isFinite(m.trains[0].at)).toBe(true);
  });
});
