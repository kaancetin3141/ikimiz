import { z } from "zod";
import { type GameDef, must, type Rng, sum } from "./types";

// Her oyuncu tahtayı kendi yönünden görür: 0 en içteki hane, 23 en uzak hane, 24 kırık taşlar.
// Aynı nokta rakip için 23 - p numaradır.
const BAR = 24;

interface S {
  pts: [number[], number[]];
  off: [number, number];
  turn: number;
  dice: number[];
  rolled: number[];
  log: string | null;
}
type M = { t: "zar" } | { t: "oyna"; from: number; die: number };

export interface TavlaView {
  mine: number[];
  theirs: number[];
  off: [number, number];
  myTurn: boolean;
  dice: number[];
  rolled: number[];
  legal: { from: number; die: number }[];
  log: string | null;
}

type Pos = Pick<S, "pts" | "off">;
const start = () => {
  const a = Array<number>(25).fill(0);
  a[23] = 2;
  a[12] = 5;
  a[7] = 3;
  a[5] = 5;
  return a;
};
const copy = (b: Pos): Pos => ({ pts: [[...b.pts[0]], [...b.pts[1]]], off: [...b.off] });

function canStep(b: Pos, seat: number, from: number, die: number): boolean {
  const me = b.pts[seat];
  if (!me[from] || (me[BAR] > 0 && from !== BAR)) return false;
  const to = from - die;
  if (to >= 0) return b.pts[1 - seat][23 - to] < 2;
  if (me.some((n, p) => p > 5 && n > 0)) return false;
  // Tam zar ya da daha geride taş yoksa büyük zarla toplanır
  return to === -1 || !me.some((n, p) => p > from && n > 0);
}

function step(b: Pos, seat: number, from: number, die: number): boolean {
  const me = b.pts[seat];
  const opp = b.pts[1 - seat];
  const to = from - die;
  me[from]--;
  if (to < 0) {
    b.off[seat]++;
    return false;
  }
  const hit = opp[23 - to] === 1;
  if (hit) {
    opp[23 - to] = 0;
    opp[BAR]++;
  }
  me[to]++;
  return hit;
}

const options = (b: Pos, seat: number, dice: number[]) =>
  [...new Set(dice)].flatMap((die) => b.pts[seat].flatMap((n, from) => (n && canStep(b, seat, from, die) ? [{ from, die }] : [])));
const without = (dice: number[], die: number) => dice.filter((_, i) => i !== dice.indexOf(die));

/** Bu zarlarla en fazla kaç hamle yapılabilir? */
function depth(b: Pos, seat: number, dice: number[]): number {
  let best = 0;
  for (const o of options(b, seat, dice)) {
    const n = copy(b);
    step(n, seat, o.from, o.die);
    best = Math.max(best, 1 + depth(n, seat, without(dice, o.die)));
    if (best === dice.length) break;
  }
  return best;
}

/** Zorunluluk kuralı: oynanabilen en çok zar oynanır; tek zar oynanabiliyorsa büyüğü. */
function legalMoves(b: Pos, seat: number, dice: number[]) {
  const max = depth(b, seat, dice);
  if (!max) return [];
  const ok = options(b, seat, dice).filter((o) => {
    const n = copy(b);
    step(n, seat, o.from, o.die);
    return 1 + depth(n, seat, without(dice, o.die)) === max;
  });
  if (max === 1 && dice.length === 2) {
    const big = Math.max(...ok.map((o) => o.die));
    return ok.filter((o) => o.die === big);
  }
  return ok;
}

/** Bot değerlendirmesi: ilerleme, kapı, açık taş ve vurma */
function rate(b: Pos, seat: number): number {
  const me = b.pts[seat];
  const opp = b.pts[1 - seat];
  let v = b.off[seat] * 12 + opp[BAR] * 9 - me[BAR] * 9 - sum(me.map((n, p) => n * (p + 1))) * 0.35;
  for (let p = 0; p < 24; p++) {
    if (me[p] >= 2) v += p <= 7 ? 3 : 1;
    if (me[p] === 1) {
      const threats = opp.filter((n, q) => n > 0 && q > 23 - p && q - (23 - p) <= 11).length;
      v -= threats * (24 - p) * 0.12;
    }
  }
  return v;
}

const roll = (rng: Rng) => 1 + Math.floor(rng() * 6);

export const tavla: GameDef<S, M, TavlaView> = {
  id: "tavla",
  title: "Tavla",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("zar") }),
    z.object({ t: z.literal("oyna"), from: z.number().int().min(0).max(BAR), die: z.number().int().min(1).max(6) }),
  ]),
  init: (rng) => ({ pts: [start(), start()], off: [0, 0], turn: rng() < 0.5 ? 0 : 1, dice: [], rolled: [], log: null }),
  waiting: (s) => [s.turn],
  move(s, seat, m, rng) {
    if (m.t === "zar") {
      must(!s.dice.length, "Önce zarını oyna");
      const a = roll(rng);
      const b = roll(rng);
      s.rolled = [a, b];
      s.dice = a === b ? [a, a, a, a] : [a, b];
      s.log = null;
      if (!legalMoves(s, seat, s.dice).length) {
        s.log = `${a}-${b} geldi, oynanacak hamle yok`;
        s.dice = [];
        s.turn = 1 - seat;
      }
      return;
    }
    must(s.dice.length, "Önce zar at");
    must(legalMoves(s, seat, s.dice).some((o) => o.from === m.from && o.die === m.die), "Bu hamle yapılamaz");
    if (step(s, seat, m.from, m.die)) s.log = "Taş kırıldı";
    s.dice = without(s.dice, m.die);
    if (!s.dice.length || !legalMoves(s, seat, s.dice).length) {
      s.dice = [];
      s.turn = 1 - seat;
    }
  },
  view: (s, seat) => ({
    mine: s.pts[seat],
    theirs: s.pts[1 - seat],
    off: [s.off[seat], s.off[1 - seat]],
    myTurn: s.turn === seat,
    dice: s.dice,
    rolled: s.rolled,
    legal: s.turn === seat && s.dice.length ? legalMoves(s, seat, s.dice) : [],
    log: s.log,
  }),
  result(s) {
    const w = s.off.findIndex((n) => n === 15);
    if (w < 0) return null;
    return { winners: [w], text: s.off[1 - w] === 0 ? "Mars! İki puan değerinde" : `Rakip ${s.off[1 - w]} taş toplamıştı` };
  },
  bot(s, seat) {
    if (!s.dice.length) return { t: "zar" };
    let best: { v: number; o: { from: number; die: number } } | null = null;
    for (const o of legalMoves(s, seat, s.dice)) {
      const n = copy(s);
      step(n, seat, o.from, o.die);
      const v = rate(n, seat);
      if (!best || v > best.v) best = { v, o };
    }
    return best ? { t: "oyna", ...best.o } : null;
  },
};
