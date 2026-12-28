import { z } from "zod";
import { type GameDef, must, type Rng, shuffled, sum } from "./types";

type Tile = [number, number];
const TARGET = 50;

interface S {
  hands: Tile[][];
  stock: Tile[];
  line: Tile[];
  turn: number;
  score: number[];
  /** Biten elin özeti; "devam" ile yeni el başlar */
  round: { winner: number | null; points: number; blocked: boolean } | null;
  log: string | null;
}
type M = { t: "koy"; i: number; end: "sol" | "sag" } | { t: "cek" } | { t: "devam" };

export interface DominoView {
  hand: Tile[];
  otherCount: number;
  stock: number;
  line: Tile[];
  myTurn: boolean;
  playable: { i: number; ends: ("sol" | "sag")[] }[];
  score: [number, number];
  target: number;
  round: { mine: boolean | null; points: number; blocked: boolean } | null;
  log: string | null;
}

const pips = (h: Tile[]) => sum(h.map(([a, b]) => a + b));
function endsFor(line: Tile[], [a, b]: Tile): ("sol" | "sag")[] {
  if (!line.length) return ["sag"];
  const left = line[0][0];
  const right = line[line.length - 1][1];
  return [...(a === left || b === left ? (["sol"] as const) : []), ...(a === right || b === right ? (["sag"] as const) : [])];
}
const canPlay = (s: S, seat: number) => s.hands[seat].some((t) => endsFor(s.line, t).length);

function deal(rng: Rng, score: number[], first?: number): S {
  const all: Tile[] = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push([a, b]);
  const d = shuffled(all, rng);
  const hands = [d.slice(0, 7), d.slice(7, 14)];
  // İlk el: en büyük çift kimdeyse o başlar
  const big = (h: Tile[]) => Math.max(-1, ...h.filter(([a, b]) => a === b).map(([a]) => a));
  return { hands, stock: d.slice(14), line: [], turn: first ?? (big(hands[0]) >= big(hands[1]) ? 0 : 1), score, round: null, log: null };
}

function finish(s: S, winner: number | null, blocked: boolean) {
  const points = winner === null ? 0 : blocked ? Math.abs(pips(s.hands[0]) - pips(s.hands[1])) : pips(s.hands[1 - winner]);
  if (winner !== null) s.score[winner] += points;
  s.round = { winner, points, blocked };
}

function pass(s: S, seat: number) {
  s.turn = 1 - seat;
  if (canPlay(s, s.turn) || s.stock.length) return;
  if (canPlay(s, seat)) {
    s.turn = seat;
    s.log = "Oynayacak taş yok, sıra geri geçti";
    return;
  }
  const [a, b] = s.hands.map(pips);
  finish(s, a === b ? null : a < b ? 0 : 1, true);
}

export const domino: GameDef<S, M, DominoView> = {
  id: "domino",
  title: "Domino",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("koy"), i: z.number().int().min(0), end: z.enum(["sol", "sag"]) }),
    z.object({ t: z.literal("cek") }),
    z.object({ t: z.literal("devam") }),
  ]),
  init: (rng) => deal(rng, [0, 0]),
  waiting: (s) => (s.round ? [0, 1] : [s.turn]),
  move(s, seat, m, rng) {
    if (m.t === "devam") {
      must(s.round, "El sürüyor");
      Object.assign(s, deal(rng, s.score, s.round.winner ?? undefined));
      return;
    }
    must(!s.round, "El bitti");
    s.log = null;
    const hand = s.hands[seat];
    if (m.t === "cek") {
      must(!canPlay(s, seat), "Oynayabileceğin taş var");
      must(s.stock.length, "Çekilecek taş kalmadı");
      hand.push(s.stock.pop()!);
      if (!s.stock.length && !canPlay(s, seat)) pass(s, seat);
      return;
    }
    const tile = hand[m.i];
    must(tile && endsFor(s.line, tile).includes(m.end), "Bu taş oraya uymaz");
    hand.splice(m.i, 1);
    const [a, b] = tile;
    if (!s.line.length) s.line.push(tile);
    else if (m.end === "sol") s.line.unshift(b === s.line[0][0] ? [a, b] : [b, a]);
    else s.line.push(a === s.line[s.line.length - 1][1] ? [a, b] : [b, a]);
    if (!hand.length) finish(s, seat, false);
    else pass(s, seat);
  },
  view: (s, seat) => ({
    hand: s.hands[seat],
    otherCount: s.hands[1 - seat].length,
    stock: s.stock.length,
    line: s.line,
    myTurn: !s.round && s.turn === seat,
    playable: s.round || s.turn !== seat ? [] : s.hands[seat].flatMap((t, i) => (endsFor(s.line, t).length ? [{ i, ends: endsFor(s.line, t) }] : [])),
    score: [s.score[seat], s.score[1 - seat]],
    target: TARGET,
    round: s.round && { mine: s.round.winner === null ? null : s.round.winner === seat, points: s.round.points, blocked: s.round.blocked },
    log: s.log,
  }),
  result(s) {
    const w = s.score.findIndex((n) => n >= TARGET);
    return w < 0 ? null : { winners: [w], text: `Skor: ${s.score[w]} - ${s.score[1 - w]}` };
  },
  bot(s, seat) {
    if (s.round) return null; // yeni eli oyuncu başlatır
    const opts = s.hands[seat].flatMap((t, i) => endsFor(s.line, t).map((end) => ({ i, end, v: t[0] + t[1] + (t[0] === t[1] ? 5 : 0) })));
    if (!opts.length) return { t: "cek" };
    const b = opts.reduce((x, y) => (y.v > x.v ? y : x));
    return { t: "koy", i: b.i, end: b.end };
  },
};
