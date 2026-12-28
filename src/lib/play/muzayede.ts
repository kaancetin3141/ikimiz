import { z } from "zod";
import { AUCTIONS } from "@/lib/content/play-content";
import { type GameDef, must, shuffled, sum } from "./types";

const BUDGET = 20;
const SLOTS = 5;
const LOTS = 14;

interface Lot {
  name: string;
  value: number;
}
interface S {
  title: string;
  lots: Lot[];
  i: number;
  bid: { seat: number; amount: number } | null;
  passed: boolean[];
  turn: number;
  opener: number;
  money: number[];
  bag: { name: string; value: number; paid: number }[][];
  log: string | null;
  done: boolean;
}
type M = { t: "artir"; by: 1 | 2 | 3 } | { t: "pas" };

export interface MuzayedeView {
  title: string;
  lot: string | null;
  lotNo: number;
  lotCount: number;
  bid: { mine: boolean; amount: number } | null;
  myTurn: boolean;
  money: [number, number];
  mine: { name: string; paid: number; value?: number }[];
  theirs: { name: string; paid: number; value?: number }[];
  maxRaise: number;
  slots: number;
  log: string | null;
}

const price = (s: S) => s.bid?.amount ?? 0;
const full = (s: S, seat: number) => s.bag[seat].length >= SLOTS || s.money[seat] < 1;

function sell(s: S, seat: number, paid: number) {
  const lot = s.lots[s.i];
  s.money[seat] -= paid;
  s.bag[seat].push({ ...lot, paid });
}

function nextLot(s: S) {
  s.i++;
  s.bid = null;
  s.passed = [false, false];
  s.opener = 1 - s.opener;
  // Tek alıcı kaldıysa kalanları 1 liradan alır
  while (s.i < s.lots.length && full(s, 0) !== full(s, 1)) {
    sell(s, full(s, 0) ? 1 : 0, 1);
    s.i++;
  }
  if (s.i >= s.lots.length || (full(s, 0) && full(s, 1))) s.done = true;
  s.turn = s.opener;
}

export const muzayede: GameDef<S, M, MuzayedeView> = {
  id: "muzayede",
  title: "Açık Artırma",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("artir"), by: z.union([z.literal(1), z.literal(2), z.literal(3)]) }),
    z.object({ t: z.literal("pas") }),
  ]),
  init(rng, opts) {
    const cat = AUCTIONS.find((a) => a.id === opts.paket) ?? shuffled(AUCTIONS, rng)[0];
    const lots = shuffled(cat.items, rng).slice(0, LOTS).map(([name, value]) => ({ name, value }));
    const opener = rng() < 0.5 ? 0 : 1;
    return { title: cat.title, lots, i: 0, bid: null, passed: [false, false], turn: opener, opener, money: [BUDGET, BUDGET], bag: [[], []], log: null, done: false };
  },
  waiting: (s) => [s.turn],
  move(s, seat, m) {
    if (m.t === "artir") {
      const amount = price(s) + m.by;
      must(amount <= s.money[seat], "Paran yetmiyor");
      s.bid = { seat, amount };
      s.log = null;
      if (s.passed[1 - seat]) {
        s.log = `${s.lots[s.i].name} ${amount} liraya satıldı`;
        sell(s, seat, amount);
        nextLot(s);
      } else s.turn = 1 - seat;
      return;
    }
    s.passed[seat] = true;
    if (s.bid) {
      s.log = `${s.lots[s.i].name} ${s.bid.amount} liraya satıldı`;
      sell(s, s.bid.seat, s.bid.amount);
      nextLot(s);
    } else if (s.passed[1 - seat]) {
      s.log = `${s.lots[s.i].name} alıcı bulamadı`;
      nextLot(s);
    } else s.turn = 1 - seat;
  },
  view(s, seat) {
    // Değerler oyun bitene kadar gizli
    const show = (b: S["bag"][number]) => b.map((x) => ({ name: x.name, paid: x.paid, ...(s.done ? { value: x.value } : {}) }));
    return {
      title: s.title,
      lot: s.done ? null : s.lots[s.i].name,
      lotNo: Math.min(s.i + 1, s.lots.length),
      lotCount: s.lots.length,
      bid: s.bid && { mine: s.bid.seat === seat, amount: s.bid.amount },
      myTurn: !s.done && s.turn === seat,
      money: [s.money[seat], s.money[1 - seat]],
      mine: show(s.bag[seat]),
      theirs: show(s.bag[1 - seat]),
      maxRaise: s.money[seat] - price(s),
      slots: SLOTS,
      log: s.log,
    };
  },
  result(s) {
    if (!s.done) return null;
    const [a, b] = s.bag.map((x) => sum(x.map((y) => y.value)));
    return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Takım değeri: ${Math.max(a, b)} - ${Math.min(a, b)}` };
  },
  bot(s, seat, rng) {
    // Bot değeri yaklaşık tahmin eder; ortalama 4 lira harcar
    const guess = s.lots[s.i].value * (0.7 + rng() * 0.6);
    const limit = Math.min(s.money[seat] - (SLOTS - s.bag[seat].length - 1), Math.round((guess / 10) * 7));
    const next = price(s) + 1;
    return next <= limit && next <= s.money[seat] ? { t: "artir", by: 1 } : { t: "pas" };
  },
};
