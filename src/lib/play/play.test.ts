import { describe, expect, test } from "bun:test";
import { BLUFFS } from "@/lib/content/play-content";
import { batak, batakAt } from "./ihale";
import { gemi, randomFleet } from "./gemi";
import { trickWinner, playable } from "./kart";
import { king } from "./king";
import { bestMelds, extend, okey, okeyAt } from "./okey";
import { domino } from "./domino";
import { pisti } from "./pisti";
import { PLAY_GAMES } from "./registry";
import { openTable, playMove, tickTable } from "./runner";
import { tavla } from "./tavla";
import { type GameDef, plain, range, sum } from "./types";

/** Tohumlu rastgelelik: hata çıkarsa aynı oyun tekrar oynatılabilir */
const seeded = (n: number) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
 
/** Botu olmayan adımlar için rastgele ama kurallı oyuncu */
function human(id: string, s: any, seat: number, rng: () => number): unknown {
  if (["domino", "batak", "king", "okey"].includes(id)) return { t: "devam" };
  if (id === "kekle") return { t: "devam" };
  if (["secer", "date-oyunu", "kac-para"].includes(id)) return s.shown ? { t: "devam" } : { t: "sec", o: Math.floor(rng() * 4) };
  if (s.lists.every((l: unknown) => l)) return rng() < 0.3 && s.lists[1 - seat].length ? { t: "itiraz", k: 0 } : { t: "tamam" };
  const letter = s.rounds[s.i].letter ?? "a";
  return { t: "liste", items: range(4).map((col) => ({ text: `${letter}${"bcdf"[Math.floor(rng() * 4)]}${col}`, col })) };
}

function playOut(def: GameDef<any, any, any>, seed: number, check?: (s: any) => void) {
  const rng = seeded(seed);
  let now = 1_000_000;
  let t = openTable(def, {}, range(def.seats).slice(2), rng, now);
  for (let n = 0; n < 60_000; n++) {
    const done = def.result(t.s);
    if (done) return { t, done, n };
    now += 200;
    t = tickTable(def, t, rng, now);
    if (def.result(t.s)) continue;
    for (const seat of def.waiting(t.s)) {
      if (def.result(t.s) || !def.waiting(t.s).includes(seat)) continue;
      const m = def.bot(t.s, seat, rng, now) ?? (def.tick ? null : human(def.id, t.s, seat, rng));
      if (m) t = playMove(def, t, seat, m, rng, now);
    }
    check?.(t.s);
    range(def.seats).forEach((x) => JSON.stringify(def.view(t.s, x)));
  }
  throw new Error(`${def.id} bitmedi (tohum ${seed})`);
}

describe("bütün oyunlar baştan sona biter", () => {
  for (const def of Object.values(PLAY_GAMES))
    test(def.id, () => {
      const rounds = ["okey", "kale"].includes(def.id) ? 4 : 25;
      for (let seed = 1; seed <= rounds; seed++) {
        const { done, t } = playOut(def, seed);
        expect(done.winners.every((w) => w >= 0 && w < def.seats)).toBe(true);
        expect(() => playMove(def, t, 0, { t: "yok" }, Math.random, 0)).toThrow();
      }
    }, 60_000);
});

describe("taş ve kart sayısı korunur", () => {
  test("tavla: her oyuncuda hep 15 taş", () => {
    for (let i = 1; i < 30; i++) playOut(tavla, i, (s) => [0, 1].forEach((x) => expect(sum(s.pts[x]) + s.off[x]).toBe(15)));
  });
  test("tavla: iki taraf aynı hanede olamaz", () => {
    for (let i = 1; i < 30; i++) playOut(tavla, i, (s) => range(24).forEach((p) => expect(s.pts[0][p] * s.pts[1][23 - p]).toBe(0)));
  });
  test("pişti: 52 kart", () => {
    for (let i = 1; i < 30; i++) playOut(pisti, i, (s) => expect(new Set([...s.stock, ...s.hands.flat(), ...s.pile, ...s.won.flat()]).size).toBe(52));
  });
  test("domino: 28 taş ve uçlar tutar", () => {
    for (let i = 1; i < 30; i++)
      playOut(domino, i, (s) => {
        expect(s.stock.length + s.hands.flat().length + s.line.length).toBe(28);
        s.line.slice(1).forEach((t: number[], k: number) => expect(t[0]).toBe(s.line[k][1]));
      });
  });
  test("okey: 106 taş, yerdeki perler kurallı", () => {
    playOut(okey, 7, (s) => {
      const all = [s.indicator, ...s.deck, ...s.hands.flat(), ...s.discards.flat(), ...s.table.flatMap((m: any) => m.tiles)];
      expect(all.length).toBe(106);
      expect(new Set(all).size).toBe(106);
      for (const m of s.table) {
        if (m.kind === "seri") m.faces.slice(1).forEach((f: any, i: number) => expect(f).toEqual({ c: m.faces[i].c, n: m.faces[i].n + 1 }));
        if (m.kind === "grup") expect(new Set(m.faces.map((f: any) => f.c)).size).toBe(m.faces.length);
        expect(m.tiles.length).toBe(m.faces.length);
      }
    });
  });
});

describe("hamleler tek tek gösterilir", () => {
  test("batak: olaylardan kurulan ara hal, o anki masayla aynı", () => {
    let old: any = null;
    let n = 0;
    playOut(batak, 11, (s) => {
      const v = batak.view(s, 0);
      if (old && old.handNo === v.handNo && v.ev.length > old.ev.length) {
        const { trick, turn, bids, high, trump, taken } = old;
        expect(batakAt(v, 0, old.ev.length)).toEqual({ trick, turn, bids, high, trump, taken });
        n++;
      }
      old = structuredClone(v);
    });
    expect(n).toBeGreaterThan(50);
  });
  test("okey: ara hal aynı, çekilen taş yazılmaz", () => {
    let old: any = null;
    let n = 0;
    playOut(okey, 7, (s) => {
      const v = okey.view(s, 0);
      expect(v.ev.every((e) => e.k !== "cek" || (e.tile === undefined && !e.put))).toBe(true);
      if (old && old.handNo === v.handNo && v.ev.length > old.ev.length) {
        const x = okeyAt(v, 0, old.ev.length);
        expect(x).toMatchObject({ deck: old.deck, table: old.table, turn: old.turn, drawn: old.drawn });
        expect(x.piles.map((p) => p.at(-1) ?? null)).toEqual(old.tops);
        for (const o of old.others) expect([x.counts[o.seat], x.opened[o.seat]]).toEqual([o.count, o.opened]);
        n++;
      }
      old = structuredClone(v);
    });
    expect(n).toBeGreaterThan(20);
  });
});

describe("gizli bilgi sızmaz", () => {
  test("amiral battı: rakip gemileri görünmez", () => {
    const rng = seeded(3);
    let t = openTable(gemi, {}, [], rng, 0);
    t = playMove(gemi, t, 0, { t: "diz", ships: randomFleet(rng) }, rng, 0);
    const v = gemi.view(t.s, 1);
    expect(v.theirs).toEqual({ hits: [], misses: [], sunk: [], left: [5, 4, 3, 3, 2] });
  });
  test("batak ve king: başkasının kartı görünmez", () => {
    for (const def of [batak, king] as GameDef<any, any, any>[]) {
      const t = openTable(def, {}, [], seeded(5), 0);
      const v = def.view(t.s, 0);
      expect(v.hand).toEqual(t.s.hands[0]);
      expect(v.others.every((o: any) => Object.keys(o).sort().join() === "count,seat")).toBe(true);
    }
  });
});

describe("kurallar", () => {
  test("amiral battı: çakışan ya da kırık gemi reddedilir", () => {
    const t = openTable(gemi, {}, [], seeded(1), 0);
    const ships = [[0, 1, 2, 3, 4], [0, 10, 20, 30], [50, 51, 52], [60, 61, 62], [70, 71]];
    expect(() => playMove(gemi, t, 0, { t: "diz", ships }, Math.random, 0)).toThrow("üst üste");
    // Satır sonundan taşan gemi
    expect(() => playMove(gemi, t, 0, { t: "diz", ships: [[8, 9, 10, 11, 12], ...ships.slice(1)] }, Math.random, 0)).toThrow();
  });
  test("tavla: kırık taş varken başka taş oynanmaz", () => {
    const t = openTable(tavla, {}, [], seeded(1), 0);
    Object.assign(t.s, { turn: 0, dice: [3, 5] });
    t.s.pts[0][23]--;
    t.s.pts[0][24]++;
    expect(tavla.view(t.s, 0).legal.every((o) => o.from === 24)).toBe(true);
  });
  test("tavla: tek zar oynanabiliyorsa büyüğü zorunlu", () => {
    const t = openTable(tavla, {}, [], seeded(1), 0);
    const mine = Array(25).fill(0);
    const theirs = Array(25).fill(0);
    mine[20] = 1;
    // 20-2=18 ve 20-6=14 açık, devamı (12) kapalı
    theirs[23 - 12] = 2;
    Object.assign(t.s, { turn: 0, dice: [2, 6], pts: [mine, theirs], off: [14, 13] });
    expect(tavla.view(t.s, 0).legal).toEqual([{ from: 20, die: 6 }]);
  });
  test("kart: renge uyma, büyütme ve koz", () => {
    const K = 13;
    expect(playable([1, 5, K + 3], [{ seat: 0, c: 3 }], K / 13, true)).toEqual([5]);
    expect(playable([K + 3, 2 * K], [{ seat: 0, c: 3 }], 1, true)).toEqual([K + 3]);
    expect(trickWinner([{ seat: 0, c: 12 }, { seat: 1, c: 0 }, { seat: 2, c: K + 1 }], 1)).toBe(2);
    expect(trickWinner([{ seat: 0, c: 12 }, { seat: 1, c: 0 }, { seat: 2, c: K + 1 }], null)).toBe(1);
  });
  test("okey: en iyi perler ve işleme", () => {
    const ok = { c: 3, n: 5 };
    const id = (c: number, n: number) => c * 13 + n - 1;
    const hand = [id(0, 10), id(0, 11), id(0, 12), id(0, 13), id(1, 13), id(2, 13), id(1, 2)];
    // 10-11-12 (33) + 13-13-13 (39)
    expect(sum(bestMelds(hand, ok).flatMap((m) => m.faces.map((f) => f.n)))).toBe(72);
    // Okey boşluğu doldurur
    expect(bestMelds([id(0, 7), id(0, 9), id(3, 5)], ok)[0].faces.map((f) => f.n)).toEqual([7, 8, 9]);
    const run = bestMelds([id(0, 7), id(0, 8), id(0, 9)], ok)[0];
    expect(extend(run, id(0, 10), ok)?.faces.length).toBe(4);
    expect(extend(run, id(1, 10), ok)).toBeNull();
  });
  test("kekle: yanıltmalar gerçek cevapla aynı değil", () => {
    for (const b of BLUFFS) {
      expect(new Set([b.a, ...b.decoys].map(plain)).size).toBe(b.decoys.length + 1);
      expect(b.decoys.length).toBeGreaterThanOrEqual(3);
    }
  });
  test("sıra karşıdayken hamle yapılamaz", () => {
    const t = openTable(pisti, {}, [], seeded(2), 0);
    const other = 1 - t.s.turn;
    expect(() => playMove(pisti, t, other, { c: t.s.hands[other][0] }, Math.random, 0)).toThrow("Sıra sende değil");
  });
});
