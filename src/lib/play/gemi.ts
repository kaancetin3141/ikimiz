import { z } from "zod";
import { type GameDef, must, pick, range, type Rng } from "./types";

export const N = 10;
export const FLEET = [5, 4, 3, 3, 2] as const;

interface S {
  ships: (number[][] | null)[];
  shots: number[][];
  turn: number;
}
type M = { t: "diz"; ships: number[][] } | { t: "ates"; c: number };

export interface GemiView {
  placing: boolean;
  waitingOther: boolean;
  myTurn: boolean;
  mine: { ships: number[][]; shots: number[] };
  theirs: { hits: number[]; misses: number[]; sunk: number[][]; left: number[] };
}

/** Gemi tek sıra ve bitişik mi? */
function validShip(cells: number[]): boolean {
  const a = [...cells].sort((x, y) => x - y);
  const step = a[1] - a[0];
  if (step !== 1 && step !== N) return false;
  if (step === 1 && Math.floor(a[0] / N) !== Math.floor(a[a.length - 1] / N)) return false;
  return a.every((c, i) => c >= 0 && c < N * N && (i === 0 || c - a[i - 1] === step));
}

export function randomFleet(rng: Rng): number[][] {
  const used = new Set<number>();
  return FLEET.map((len) => {
    for (;;) {
      const vertical = rng() < 0.5;
      const row = Math.floor(rng() * (vertical ? N - len + 1 : N));
      const col = Math.floor(rng() * (vertical ? N : N - len + 1));
      const cells = range(len).map((i) => (row + (vertical ? i : 0)) * N + col + (vertical ? 0 : i));
      if (cells.some((c) => used.has(c))) continue;
      cells.forEach((c) => used.add(c));
      return cells;
    }
  });
}

const sunkShips = (ships: number[][], shots: number[]) => ships.filter((sh) => sh.every((c) => shots.includes(c)));

export const gemi: GameDef<S, M, GemiView> = {
  id: "gemi",
  title: "Amiral Battı",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("diz"), ships: z.array(z.array(z.number().int()).max(5)).length(FLEET.length) }),
    z.object({ t: z.literal("ates"), c: z.number().int().min(0).max(N * N - 1) }),
  ]),
  init: (rng) => ({ ships: [null, null], shots: [[], []], turn: rng() < 0.5 ? 0 : 1 }),
  waiting: (s) => (s.ships.includes(null) ? [0, 1].filter((i) => !s.ships[i]) : [s.turn]),
  move(s, seat, m) {
    if (m.t === "diz") {
      must(!s.ships[seat], "Gemilerin zaten dizildi");
      must(m.ships.every((sh, i) => sh.length === FLEET[i] && validShip(sh)), "Gemiler düzgün dizilmemiş");
      const all = m.ships.flat();
      must(new Set(all).size === all.length, "Gemiler üst üste gelemez");
      s.ships[seat] = m.ships;
      return;
    }
    const enemy = s.ships[1 - seat];
    must(enemy && s.ships[seat], "Önce gemiler dizilmeli");
    must(!s.shots[seat].includes(m.c), "Oraya zaten ateş ettin");
    s.shots[seat].push(m.c);
    if (!enemy.flat().includes(m.c)) s.turn = 1 - seat; // isabet eden bir daha atar
  },
  view(s, seat) {
    const o = 1 - seat;
    const enemy = s.ships[o] ?? [];
    const cells = enemy.flat();
    const sunk = sunkShips(enemy, s.shots[seat]);
    return {
      placing: !s.ships[seat],
      waitingOther: !!s.ships[seat] && !s.ships[o],
      myTurn: !s.ships.includes(null) && s.turn === seat,
      mine: { ships: s.ships[seat] ?? [], shots: s.shots[o] },
      theirs: {
        hits: s.shots[seat].filter((c) => cells.includes(c)),
        misses: s.shots[seat].filter((c) => !cells.includes(c)),
        sunk,
        left: FLEET.filter((_, i) => !enemy[i] || !sunk.includes(enemy[i])),
      },
    };
  },
  result(s) {
    for (const seat of [0, 1]) {
      const enemy = s.ships[1 - seat];
      if (enemy && sunkShips(enemy, s.shots[seat]).length === FLEET.length)
        return { winners: [seat], text: `${s.shots[seat].length} atışta bütün gemiler battı` };
    }
    return null;
  },
  bot(s, seat, rng) {
    if (!s.ships[seat]) return { t: "diz", ships: randomFleet(rng) };
    const shots = s.shots[seat];
    const enemy = s.ships[1 - seat] ?? [];
    const sunk = sunkShips(enemy, shots).flat();
    const open = shots.filter((c) => enemy.flat().includes(c) && !sunk.includes(c));
    const near = (c: number) =>
      [c % N > 0 ? c - 1 : -1, c % N < N - 1 ? c + 1 : -1, c - N, c + N].filter((x) => x >= 0 && x < N * N && !shots.includes(x));
    // Vurulan iki kare hizalıysa aynı doğrultuda devam et
    const aligned = open.flatMap((a) => near(a).filter((x) => open.includes(2 * a - x)));
    const targets = aligned.length ? aligned : open.flatMap(near);
    const free = range(N * N).filter((c) => !shots.includes(c));
    const checker = free.filter((c) => (Math.floor(c / N) + c) % 2 === 0);
    return { t: "ates", c: pick(targets.length ? targets : checker.length ? checker : free, rng) };
  },
};
