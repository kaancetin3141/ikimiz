import { z } from "zod";
import { deck, playable, power, rankOf, sortHand, suitOf, type TrickCard, trickWinner } from "./kart";
import { type GameDef, must, pick, range, type Rng } from "./types";

// Eşli Batak: çift aynı takımdadır (koltuk 0 ve 1), karşılarında iki bot oynar (2 ve 3).
// Masa sırası 0 → 2 → 1 → 3: ortaklar karşılıklı oturur.
export const ORDER = [0, 2, 1, 3];
export const after = (seat: number) => ORDER[(ORDER.indexOf(seat) + 1) % 4];
const team = (seat: number) => (seat < 2 ? 0 : 1);
const HANDS = 5;
const MIN_BID = 7;

export interface TrickTable {
  hands: number[][];
  trick: TrickCard[];
  lastTrick: TrickCard[];
  lastWinner: number | null;
  turn: number;
}

/** Masada olanlar, sırasıyla: tahta botların hamlelerini bununla tek tek gösterir. Yalnız herkesin gördüğü bilgi. */
export type BatakEvent = { k: "ihale"; seat: number; n: number } | { k: "koz"; seat: number; suit: number } | { k: "kart"; seat: number; c: number } | { k: "el"; by: number; seat?: undefined };

interface S extends TrickTable {
  /** Bu elin olayları; bu özellikten önce açılmış masalarda yok */
  ev?: BatakEvent[];
  dealer: number;
  handNo: number;
  bids: (number | null)[]; // 0: pas
  high: { seat: number; n: number } | null;
  trump: number | null;
  phase: "ihale" | "koz" | "oyun" | "ozet";
  taken: number[]; // takım başına el
  score: number[];
  summary: { made: boolean; bid: number; mine: number; team: number } | null;
}
type M = { t: "ihale"; n: number } | { t: "koz"; suit: number } | { t: "kart"; c: number } | { t: "devam" };

export interface SeatInfo {
  seat: number;
  count: number;
}
export interface BatakView {
  phase: S["phase"];
  hand: number[];
  playable: number[];
  others: SeatInfo[];
  trick: TrickCard[];
  lastTrick: TrickCard[];
  lastWinner: number | null;
  turn: number;
  myTurn: boolean;
  bids: (number | null)[];
  high: { seat: number; n: number } | null;
  minBid: number;
  trump: number | null;
  taken: [number, number];
  score: [number, number];
  handNo: number;
  handCount: number;
  summary: { made: boolean; bid: number; ours: boolean; tricks: number } | null;
  ev: BatakEvent[];
}

function deal(s: S, rng: Rng) {
  const d = deck(rng);
  s.hands = range(4).map((i) => sortHand(d.slice(i * 13, i * 13 + 13)));
  Object.assign(s, { trick: [], lastTrick: [], lastWinner: null, bids: [null, null, null, null], high: null, trump: null, phase: "ihale", taken: [0, 0], turn: after(s.dealer), ev: [] });
}

export type BatakScene = Pick<BatakView, "trick" | "turn" | "bids" | "high" | "trump" | "taken">;
/** Masanın ilk `k` olaydan sonraki hali */
export function batakAt(v: BatakView, seat: number, k: number): BatakScene {
  if (k >= v.ev.length) return v;
  const first = v.ev[0] as { seat: number };
  const s: BatakScene = { trick: [], turn: first.seat, bids: [null, null, null, null], high: null, trump: null, taken: [0, 0] };
  for (const e of v.ev.slice(0, k)) {
    if (e.k === "ihale") {
      s.bids[e.seat] = e.n;
      if (e.n) s.high = { seat: e.seat, n: e.n };
      s.turn = after(e.seat);
      // Herkes pas dediyse ihale dağıtana kalır
      if (s.bids.every((b) => b !== null) && v.high) Object.assign(s, { high: v.high, turn: v.high.seat });
    } else if (e.k === "koz") {
      s.trump = e.suit;
    } else if (e.k === "kart") {
      s.trick.push({ seat: e.seat, c: e.c });
      s.turn = after(e.seat);
    } else {
      s.trick = [];
      s.turn = e.by;
      s.taken[team(e.by) === team(seat) ? 0 : 1]++;
    }
  }
  return s;
}

/** Elin tahmini gücü: seçilen koz için alınabilecek el sayısı */
function strength(hand: number[], trump: number): number {
  let n = 0;
  for (const suit of range(4)) {
    const cards = hand.filter((c) => suitOf(c) === suit);
    n += cards.filter((c) => rankOf(c) === 0).length * 0.95 + cards.filter((c) => rankOf(c) === 12 && cards.length > 1).length * 0.7;
    if (suit === trump) n += Math.max(0, cards.length - 3) * 0.9 + cards.filter((c) => [11, 10].includes(rankOf(c))).length * 0.4;
    else if (cards.length < 2) n += 0.6;
  }
  return n;
}
const bestSuit = (hand: number[]) => range(4).reduce((a, b) => (strength(hand, b) > strength(hand, a) ? b : a));

/** Batak ve King botlarının ortak kart seçimi */
export function botCard(s: TrickTable, seat: number, trump: number | null, mustBeat: boolean, wantTricks: boolean, isFriend: (x: number) => boolean, rng: Rng): number {
  const opts = playable(s.hands[seat], s.trick, trump, mustBeat);
  const cost = (c: number) => power(c) + (trump !== null && suitOf(c) === trump ? 14 : 0);
  const low = opts.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  const high = opts.reduce((a, b) => (cost(b) > cost(a) ? b : a));
  if (!s.trick.length) return wantTricks ? (opts.find((c) => rankOf(c) === 0) ?? pick(opts, rng)) : low;
  const wins = opts.filter((c) => trickWinner([...s.trick, { seat, c }], trump) === seat);
  if (!wantTricks) {
    const lose = opts.filter((c) => !wins.includes(c));
    return lose.length ? lose.reduce((a, b) => (cost(b) > cost(a) ? b : a)) : s.trick.length === 3 ? high : low;
  }
  if (isFriend(trickWinner(s.trick, trump)) || !wins.length) return low;
  return s.trick.length === 3 ? wins.reduce((a, b) => (cost(b) < cost(a) ? b : a)) : wins.reduce((a, b) => (cost(b) > cost(a) ? b : a));
}

/** Kartı oynar; el tamamlandıysa alanı döndürür */
export function playCard(s: TrickTable, seat: number, c: number, trump: number | null, mustBeat: boolean): number | null {
  must(s.hands[seat].includes(c), "Bu kart elinde yok");
  must(playable(s.hands[seat], s.trick, trump, mustBeat).includes(c), "Renge uymalı ya da büyütmelisin");
  s.hands[seat] = s.hands[seat].filter((x) => x !== c);
  s.trick.push({ seat, c });
  if (s.trick.length < 4) {
    s.turn = after(seat);
    return null;
  }
  const w = trickWinner(s.trick, trump);
  s.lastTrick = s.trick;
  s.lastWinner = w;
  s.trick = [];
  s.turn = w;
  return w;
}

export const batak: GameDef<S, M, BatakView> = {
  id: "batak",
  title: "Eşli Batak",
  seats: 4,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("ihale"), n: z.number().int().min(0).max(13) }),
    z.object({ t: z.literal("koz"), suit: z.number().int().min(0).max(3) }),
    z.object({ t: z.literal("kart"), c: z.number().int().min(0).max(51) }),
    z.object({ t: z.literal("devam") }),
  ]),
  init(rng) {
    const s = { dealer: pick(ORDER, rng), handNo: 1, score: [0, 0], summary: null } as unknown as S;
    deal(s, rng);
    return s;
  },
  waiting: (s) => (s.phase === "ozet" ? [0, 1] : [s.turn]),
  move(s, seat, m, rng) {
    if (m.t === "devam") {
      must(s.phase === "ozet", "El sürüyor");
      s.handNo++;
      s.dealer = after(s.dealer);
      s.summary = null;
      deal(s, rng);
      return;
    }
    if (m.t === "ihale") {
      must(s.phase === "ihale", "İhale bitti");
      must(m.n === 0 || m.n >= Math.max(MIN_BID, (s.high?.n ?? 0) + 1), "Daha yüksek söylemelisin");
      s.bids[seat] = m.n;
      if (m.n) s.high = { seat, n: m.n };
      s.ev?.push({ k: "ihale", seat, n: m.n });
      if (s.bids.every((b) => b !== null)) {
        // Herkes pas derse dağıtan en düşük ihaleyi alır
        s.high ??= { seat: s.dealer, n: MIN_BID };
        s.phase = "koz";
        s.turn = s.high.seat;
      } else s.turn = after(seat);
      return;
    }
    if (m.t === "koz") {
      must(s.phase === "koz", "Koz seçilemez");
      s.trump = m.suit;
      s.ev?.push({ k: "koz", seat, suit: m.suit });
      s.phase = "oyun";
      return;
    }
    must(s.phase === "oyun", "Önce ihale bitmeli");
    const w = playCard(s, seat, m.c, s.trump, true);
    s.ev?.push({ k: "kart", seat, c: m.c });
    if (w === null) return;
    s.ev?.push({ k: "el", by: w });
    s.taken[team(w)]++;
    if (s.hands.some((h) => h.length)) return;
    const { seat: bidder, n } = s.high!;
    const bt = team(bidder);
    const made = s.taken[bt] >= n;
    s.score[bt] += made ? s.taken[bt] : -n;
    s.score[1 - bt] += s.taken[1 - bt];
    s.summary = { made, bid: n, mine: s.taken[bt], team: bt };
    s.phase = "ozet";
  },
  view: (s, seat) => ({
    phase: s.phase,
    hand: s.hands[seat],
    playable: s.phase === "oyun" && s.turn === seat ? playable(s.hands[seat], s.trick, s.trump, true) : [],
    others: ORDER.filter((x) => x !== seat).map((x) => ({ seat: x, count: s.hands[x].length })),
    trick: s.trick,
    lastTrick: s.lastTrick,
    lastWinner: s.lastWinner,
    turn: s.turn,
    myTurn: s.phase !== "ozet" && s.turn === seat,
    bids: s.bids,
    high: s.high,
    minBid: Math.max(MIN_BID, (s.high?.n ?? 0) + 1),
    trump: s.trump,
    taken: [s.taken[team(seat)], s.taken[1 - team(seat)]],
    score: [s.score[team(seat)], s.score[1 - team(seat)]],
    handNo: s.handNo,
    handCount: HANDS,
    summary: s.summary && { made: s.summary.made, bid: s.summary.bid, ours: s.summary.team === team(seat), tricks: s.summary.mine },
    ev: s.ev ?? [],
  }),
  result(s) {
    if (s.phase !== "ozet" || s.handNo < HANDS) return null;
    const [a, b] = s.score;
    return { winners: a === b ? [] : a > b ? [0, 1] : [2, 3], text: `Siz ${a}, rakipler ${b}` };
  },
  bot(s, seat, rng) {
    if (s.phase === "ozet") return null;
    const hand = s.hands[seat];
    if (s.phase === "ihale") {
      // Ortaktan ortalama üç el beklenir
      const n = Math.floor(strength(hand, bestSuit(hand)) + 3);
      const min = Math.max(MIN_BID, (s.high?.n ?? 0) + 1);
      return { t: "ihale", n: n >= min && !(s.high && team(s.high.seat) === team(seat)) ? min : 0 };
    }
    if (s.phase === "koz") return { t: "koz", suit: bestSuit(hand) };
    return { t: "kart", c: botCard(s, seat, s.trump, true, true, (x) => team(x) === team(seat), rng) };
  },
};
