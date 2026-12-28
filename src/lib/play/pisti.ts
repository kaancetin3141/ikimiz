import { z } from "zod";
import { deck, rankOf } from "./kart";
import { type GameDef, must, pick } from "./types";

const JACK = 10;
const TWO_CLUBS = 3 * 13 + 1;
const TEN_DIAMONDS = 2 * 13 + 9;

interface S {
  stock: number[];
  hands: number[][];
  pile: number[];
  won: number[][];
  bonus: number[];
  turn: number;
  last: number | null;
  event: { seat: number; c: number; kind: "at" | "al" | "pisti" } | null;
}
type M = { c: number };

export interface PistiView {
  hand: number[];
  otherCount: number;
  top: number | null;
  pileCount: number;
  stock: number;
  won: [number, number];
  pistis: [number, number];
  myTurn: boolean;
  event: { mine: boolean; c: number; kind: "at" | "al" | "pisti" } | null;
}

const cardPoints = (c: number) => (c === TWO_CLUBS ? 2 : c === TEN_DIAMONDS ? 3 : rankOf(c) === 0 || rankOf(c) === JACK ? 1 : 0);
export function pistiScore(s: Pick<S, "won" | "bonus">): [number, number] {
  const p = [0, 1].map((i) => s.bonus[i] + s.won[i].reduce((a, c) => a + cardPoints(c), 0));
  if (s.won[0].length !== s.won[1].length) p[s.won[0].length > s.won[1].length ? 0 : 1] += 3;
  return [p[0], p[1]];
}

export const pisti: GameDef<S, M, PistiView> = {
  id: "pisti",
  title: "Pişti",
  seats: 2,
  schema: z.object({ c: z.number().int().min(0).max(51) }),
  init(rng) {
    let d = deck(rng);
    // Yerdeki açık kart vale olmasın
    while (rankOf(d[3]) === JACK) d = deck(rng);
    const turn = rng() < 0.5 ? 0 : 1;
    return { pile: d.slice(0, 4), hands: [d.slice(4, 8), d.slice(8, 12)], stock: d.slice(12), won: [[], []], bonus: [0, 0], turn, last: null, event: null };
  },
  waiting: (s) => [s.turn],
  move(s, seat, { c }) {
    const hand = s.hands[seat];
    must(hand.includes(c), "Bu kart elinde yok");
    hand.splice(hand.indexOf(c), 1);
    const top = s.pile.at(-1);
    const match = top !== undefined && rankOf(top) === rankOf(c);
    if (match || (top !== undefined && rankOf(c) === JACK)) {
      const isPisti = match && s.pile.length === 1;
      if (isPisti) s.bonus[seat] += rankOf(c) === JACK ? 20 : 10;
      s.won[seat].push(...s.pile, c);
      s.pile = [];
      s.last = seat;
      s.event = { seat, c, kind: isPisti ? "pisti" : "al" };
    } else {
      s.pile.push(c);
      s.event = { seat, c, kind: "at" };
    }
    s.turn = 1 - seat;
    if (!s.hands[0].length && !s.hands[1].length) {
      if (s.stock.length) {
        s.hands = [s.stock.slice(0, 4), s.stock.slice(4, 8)];
        s.stock = s.stock.slice(8);
      } else if (s.last !== null) {
        s.won[s.last].push(...s.pile); // yerde kalanlar son alana
        s.pile = [];
      }
    }
  },
  view: (s, seat) => ({
    hand: s.hands[seat],
    otherCount: s.hands[1 - seat].length,
    top: s.pile.at(-1) ?? null,
    pileCount: s.pile.length,
    stock: s.stock.length,
    won: [s.won[seat].length, s.won[1 - seat].length],
    pistis: [s.bonus[seat] / 10, s.bonus[1 - seat] / 10],
    myTurn: s.turn === seat,
    event: s.event && { mine: s.event.seat === seat, c: s.event.c, kind: s.event.kind },
  }),
  result(s) {
    if (s.stock.length || s.hands[0].length || s.hands[1].length) return null;
    const [a, b] = pistiScore(s);
    return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Puan: ${Math.max(a, b)} - ${Math.min(a, b)}` };
  },
  bot(s, seat, rng) {
    const hand = s.hands[seat];
    const top = s.pile.at(-1);
    const same = hand.find((c) => top !== undefined && rankOf(c) === rankOf(top));
    if (same !== undefined) return { c: same };
    const jack = hand.find((c) => rankOf(c) === JACK);
    if (jack !== undefined && s.pile.length >= 3) return { c: jack };
    // Görülmüş kartlardan çok çıkanı at: rakipte eşi olma ihtimali düşer
    const seen = [...s.won.flat(), ...s.pile];
    const rest = hand.filter((c) => rankOf(c) !== JACK);
    const pool = rest.length ? rest : hand;
    const count = (c: number) => seen.filter((x) => rankOf(x) === rankOf(c)).length - cardPoints(c);
    const best = Math.max(...pool.map(count));
    return { c: pick(pool.filter((c) => count(c) === best), rng) };
  },
};
