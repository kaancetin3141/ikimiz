import { z } from "zod";
import { type GameDef, must, pick, range, type Rng } from "./types";

export const W = 7;
const COLORS = 6;
const TURNS = 8; // kişi başı tur
const MOVES = 3; // turdaki hamle
const POWER_COST = 6;

interface S {
  b: number[];
  turn: number;
  left: number;
  turnsDone: number[];
  score: number[];
  energy: number[];
  frozen: boolean[];
  /** Son hamlenin kareleri: telefonda sırayla oynatılır */
  frames: number[][];
  frameId: number;
  log: string | null;
}
type M = { t: "degis"; a: number; b: number } | { t: "kasik"; a: number } | { t: "dondur" };

export interface SekerView {
  b: number[];
  myTurn: boolean;
  left: number;
  turnsLeft: [number, number];
  score: [number, number];
  energy: [number, number];
  cost: number;
  frames: number[][];
  frameId: number;
  log: string | null;
}

const adjacent = (a: number, b: number) => (Math.abs(a - b) === 1 && Math.floor(a / W) === Math.floor(b / W)) || Math.abs(a - b) === W;

/** En az üçlü sıraların hepsi */
export function matches(b: number[]): number[][] {
  const out: number[][] = [];
  const scan = (idx: (i: number, j: number) => number) => {
    for (let i = 0; i < W; i++) {
      let run = [idx(i, 0)];
      for (let j = 1; j <= W; j++) {
        const c = j < W ? idx(i, j) : -1;
        if (c >= 0 && b[c] >= 0 && b[c] === b[run[0]]) run.push(c);
        else {
          if (run.length >= 3) out.push(run);
          run = [c];
        }
      }
    }
  };
  scan((i, j) => i * W + j);
  scan((i, j) => j * W + i);
  return out;
}

const swapped = (b: number[], x: number, y: number) => {
  const n = [...b];
  [n[x], n[y]] = [n[y], n[x]];
  return n;
};
export const goodSwaps = (b: number[]) =>
  range(W * W).flatMap((a) => [a + 1, a + W].filter((c) => c < W * W && adjacent(a, c) && matches(swapped(b, a, c)).length).map((c) => ({ a, b: c })));

function fresh(rng: Rng): number[] {
  for (;;) {
    const b = range(W * W).map(() => Math.floor(rng() * COLORS));
    if (!matches(b).length && goodSwaps(b).length) return b;
  }
}

function drop(b: number[], rng: Rng) {
  for (let x = 0; x < W; x++) {
    const col = range(W).map((y) => b[y * W + x]).filter((v) => v >= 0);
    while (col.length < W) col.unshift(Math.floor(rng() * COLORS));
    col.forEach((v, y) => (b[y * W + x] = v));
  }
}

/** Patlamaları bitene kadar işler; ilk dalgadaki en uzun sıra döner */
function settle(s: S, seat: number, rng: Rng): number {
  let first = 0;
  for (let wave = 1; wave < 30; wave++) {
    const m = matches(s.b);
    if (!m.length) break;
    if (wave === 1) first = Math.max(...m.map((r) => r.length));
    const cells = new Set(m.flat());
    s.score[seat] += cells.size * 10 * wave;
    s.energy[seat] = Math.min(POWER_COST * 2, s.energy[seat] + Math.max(0, cells.size - 3) + (wave > 1 ? 1 : 0));
    cells.forEach((c) => (s.b[c] = -1));
    s.frames.push([...s.b]);
    drop(s.b, rng);
    s.frames.push([...s.b]);
  }
  if (!goodSwaps(s.b).length) {
    s.b = fresh(rng);
    s.frames.push([...s.b]);
  }
  return first;
}

function endMove(s: S, seat: number) {
  if (s.left > 0) return;
  s.turnsDone[seat]++;
  s.turn = 1 - seat;
  s.left = MOVES - (s.frozen[s.turn] ? 1 : 0);
  s.frozen[s.turn] = false;
}

export const seker: GameDef<S, M, SekerView> = {
  id: "seker",
  title: "Şeker Düellosu",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("degis"), a: z.number().int().min(0).max(W * W - 1), b: z.number().int().min(0).max(W * W - 1) }),
    z.object({ t: z.literal("kasik"), a: z.number().int().min(0).max(W * W - 1) }),
    z.object({ t: z.literal("dondur") }),
  ]),
  init: (rng) => ({ b: fresh(rng), turn: rng() < 0.5 ? 0 : 1, left: MOVES, turnsDone: [0, 0], score: [0, 0], energy: [0, 0], frozen: [false, false], frames: [], frameId: 0, log: null }),
  waiting: (s) => [s.turn],
  move(s, seat, m, rng) {
    if (m.t === "dondur") {
      must(s.energy[seat] >= POWER_COST, "Enerjin yetmiyor");
      must(!s.frozen[1 - seat], "Rakip zaten donuk");
      s.energy[seat] -= POWER_COST;
      s.frozen[1 - seat] = true;
      s.log = "Buz: rakip sonraki turunda bir hamle eksik oynar";
      return;
    }
    s.frames = [];
    s.frameId++;
    s.log = null;
    if (m.t === "kasik") {
      must(s.energy[seat] >= POWER_COST, "Enerjin yetmiyor");
      s.energy[seat] -= POWER_COST;
      const x = m.a % W;
      const y = Math.floor(m.a / W);
      const area = range(W * W).filter((c) => Math.abs((c % W) - x) <= 1 && Math.abs(Math.floor(c / W) - y) <= 1);
      s.score[seat] += area.length * 10;
      area.forEach((c) => (s.b[c] = -1));
      s.frames.push([...s.b]);
      drop(s.b, rng);
      s.frames.push([...s.b]);
      settle(s, seat, rng);
      return; // güç kartı hamle harcamaz
    }
    must(adjacent(m.a, m.b), "Yan yana iki şeker seç");
    const n = swapped(s.b, m.a, m.b);
    must(matches(n).length, "Bu değişim üçlü yapmıyor");
    s.b = n;
    s.frames.push([...n]);
    if (settle(s, seat, rng) >= 4) s.log = "Büyük patlama: ek hamle";
    else s.left--;
    endMove(s, seat);
  },
  view: (s, seat) => ({
    b: s.b,
    myTurn: s.turn === seat,
    left: s.left,
    turnsLeft: [TURNS - s.turnsDone[seat], TURNS - s.turnsDone[1 - seat]],
    score: [s.score[seat], s.score[1 - seat]],
    energy: [s.energy[seat], s.energy[1 - seat]],
    cost: POWER_COST,
    frames: s.frames,
    frameId: s.frameId,
    log: s.log,
  }),
  result(s) {
    if (s.turnsDone.some((n) => n < TURNS)) return null;
    const [a, b] = s.score;
    return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Skor: ${Math.max(a, b)} - ${Math.min(a, b)}` };
  },
  bot(s, seat, rng) {
    if (s.energy[seat] >= POWER_COST) return { t: "kasik", a: W * 3 + 3 };
    const opts = goodSwaps(s.b).map((o) => ({ ...o, v: new Set(matches(swapped(s.b, o.a, o.b)).flat()).size }));
    const max = Math.max(...opts.map((o) => o.v));
    // Bot her zaman en iyisini görmez
    const o = pick(rng() < 0.7 ? opts.filter((x) => x.v === max) : opts, rng);
    return { t: "degis", a: o.a, b: o.b };
  },
};
