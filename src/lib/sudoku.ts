import { range, shuffled } from "@/lib/play/types";

export type Grid = number[]; // 81 hane, 0: boş

const PEERS: number[][] = range(81).map((i) => {
  const r = Math.floor(i / 9);
  const c = i % 9;
  return range(81).filter((k) => {
    const kr = Math.floor(k / 9);
    const kc = k % 9;
    return k !== i && (kr === r || kc === c || (Math.floor(kr / 3) === Math.floor(r / 3) && Math.floor(kc / 3) === Math.floor(c / 3)));
  });
});
export const peersOf = (i: number) => PEERS[i];

/** Çözüm sayısını `limit`e kadar sayar; ilk çözümü `g` içinde bırakmaz */
function solve(g: Grid, limit: number, rng?: () => number, keep?: (g: Grid) => void): number {
  let best = -1;
  let opts: number[] = [];
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const used = new Set(PEERS[i].map((k) => g[k]));
    const o = range(9).map((n) => n + 1).filter((n) => !used.has(n));
    if (best < 0 || o.length < opts.length) {
      best = i;
      opts = o;
      if (o.length < 2) break;
    }
  }
  if (best < 0) {
    keep?.([...g]);
    return 1;
  }
  let n = 0;
  for (const v of rng ? shuffled(opts, rng) : opts) {
    g[best] = v;
    n += solve(g, limit - n, rng, keep);
    if (n >= limit) break;
  }
  g[best] = 0;
  return n;
}

/** Tek çözümlü bulmaca üretir */
export function makeSudoku(clues: number, rng: () => number): { puzzle: Grid; solution: Grid } {
  let solution: Grid = [];
  solve(range(81).map(() => 0), 1, rng, (g) => (solution = g));
  const puzzle = [...solution];
  let left = 81;
  for (const i of shuffled(range(81), rng)) {
    if (left <= clues) break;
    const v = puzzle[i];
    puzzle[i] = 0;
    if (solve([...puzzle], 2) > 1) puzzle[i] = v;
    else left--;
  }
  return { puzzle, solution };
}
