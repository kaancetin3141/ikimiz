import { z } from "zod";
import { after, botCard, ORDER, playCard, type TrickTable } from "./ihale";
import { deck, playable, rankOf, sortHand, suitOf, type TrickCard } from "./kart";
import { type GameDef, must, pick, range, type Rng } from "./types";

// King (kısa oyun): herkes sırayla iki oyun seçer, bir ceza ve bir koz. Toplam 8 el.
export const CEZALAR = [
  { id: "el", title: "El almaz", desc: "Alınan her el -50" },
  { id: "kupa", title: "Kupa almaz", desc: "Her kupa -30" },
  { id: "erkek", title: "Erkek almaz", desc: "Her vale ve papaz -60" },
  { id: "kiz", title: "Kız almaz", desc: "Her kız -100" },
  { id: "rifki", title: "Rıfkı", desc: "Kupa papazı -320" },
  { id: "son2", title: "Son iki", desc: "Son iki elin her biri -180" },
] as const;
export type Ceza = (typeof CEZALAR)[number]["id"];
const KING_HEARTS = 13 + 12;
const HANDS = 8;

interface S extends TrickTable {
  handNo: number;
  chooser: number;
  game: { kind: Ceza | "koz"; suit: number | null } | null;
  used: { ceza: Ceza[]; koz: number[] }[];
  gone: Ceza[];
  won: TrickCard[][];
  tricks: number[];
  last2: number[];
  score: number[];
  round: number[] | null;
}
type M = { t: "sec"; kind: Ceza | "koz"; suit?: number } | { t: "kart"; c: number } | { t: "devam" };

export interface KingView {
  phase: "sec" | "oyun" | "ozet";
  hand: number[];
  playable: number[];
  others: { seat: number; count: number }[];
  trick: TrickCard[];
  lastTrick: TrickCard[];
  lastWinner: number | null;
  turn: number;
  myTurn: boolean;
  chooser: number;
  game: { kind: Ceza | "koz"; suit: number | null } | null;
  choices: { ceza: Ceza[]; koz: boolean };
  tricks: number[];
  score: number[];
  round: number[] | null;
  handNo: number;
  handCount: number;
}

function deal(s: S, rng: Rng) {
  const d = deck(rng);
  s.hands = range(4).map((i) => sortHand(d.slice(i * 13, i * 13 + 13)));
  Object.assign(s, { trick: [], lastTrick: [], lastWinner: null, game: null, won: [[], [], [], []], tricks: [0, 0, 0, 0], last2: [], round: null, turn: s.chooser });
}

const choices = (s: S, seat: number) => ({
  ceza: s.used[seat].ceza.length ? [] : CEZALAR.map((c) => c.id).filter((c) => !s.gone.includes(c)),
  koz: !s.used[seat].koz.length,
});

function settle(s: S): number[] {
  const kind = s.game!.kind;
  return range(4).map((x) => {
    const cards = s.won[x].map((t) => t.c);
    switch (kind) {
      case "koz": return s.tricks[x] * 50;
      case "el": return s.tricks[x] * -50;
      case "kupa": return cards.filter((c) => suitOf(c) === 1).length * -30;
      case "erkek": return cards.filter((c) => [10, 12].includes(rankOf(c))).length * -60;
      case "kiz": return cards.filter((c) => rankOf(c) === 11).length * -100;
      case "rifki": return cards.includes(KING_HEARTS) ? -320 : 0;
      case "son2": return s.last2.filter((w) => w === x).length * -180;
    }
  });
}

const trumpOf = (s: S) => (s.game?.kind === "koz" ? s.game.suit : null);

export const king: GameDef<S, M, KingView> = {
  id: "king",
  title: "King",
  seats: 4,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("sec"), kind: z.enum(["el", "kupa", "erkek", "kiz", "rifki", "son2", "koz"]), suit: z.number().int().min(0).max(3).optional() }),
    z.object({ t: z.literal("kart"), c: z.number().int().min(0).max(51) }),
    z.object({ t: z.literal("devam") }),
  ]),
  init(rng) {
    const s = { handNo: 1, chooser: pick(ORDER, rng), score: [0, 0, 0, 0], gone: [], used: range(4).map(() => ({ ceza: [], koz: [] })) } as unknown as S;
    deal(s, rng);
    return s;
  },
  waiting: (s) => (s.round ? [0, 1] : [s.turn]),
  move(s, seat, m, rng) {
    if (m.t === "devam") {
      must(s.round, "El sürüyor");
      s.handNo++;
      s.chooser = after(s.chooser);
      deal(s, rng);
      return;
    }
    must(!s.round, "El bitti");
    if (m.t === "sec") {
      must(!s.game, "Oyun seçildi");
      const ok = choices(s, seat);
      if (m.kind === "koz") {
        must(ok.koz && m.suit !== undefined, "Koz hakkını kullandın");
        s.used[seat].koz.push(m.suit);
        s.game = { kind: "koz", suit: m.suit };
      } else {
        must(ok.ceza.includes(m.kind), "Bu ceza seçilemez");
        s.used[seat].ceza.push(m.kind);
        s.gone.push(m.kind);
        s.game = { kind: m.kind, suit: null };
      }
      return;
    }
    must(s.game, "Önce oyun seçilmeli");
    const w = playCard(s, seat, m.c, trumpOf(s), s.game.kind === "koz");
    if (w === null) return;
    s.won[w].push(...s.lastTrick);
    s.tricks[w]++;
    const left = s.hands[0].length;
    if (left < 2) s.last2.push(w);
    // Rıfkı alınınca elin kalanı sonucu değiştirmez
    if (left && !(s.game.kind === "rifki" && s.won.flat().some((t) => t.c === KING_HEARTS))) return;
    s.round = settle(s);
    s.score = s.score.map((n, i) => n + s.round![i]);
  },
  view: (s, seat) => ({
    phase: s.round ? "ozet" : s.game ? "oyun" : "sec",
    hand: s.hands[seat],
    playable: !s.round && s.game && s.turn === seat ? playable(s.hands[seat], s.trick, trumpOf(s), s.game.kind === "koz") : [],
    others: ORDER.filter((x) => x !== seat).map((x) => ({ seat: x, count: s.hands[x].length })),
    trick: s.trick,
    lastTrick: s.lastTrick,
    lastWinner: s.lastWinner,
    turn: s.turn,
    myTurn: !s.round && s.turn === seat,
    chooser: s.chooser,
    game: s.game,
    choices: choices(s, seat),
    tricks: s.tricks,
    score: s.score,
    round: s.round,
    handNo: s.handNo,
    handCount: HANDS,
  }),
  result(s) {
    if (!s.round || s.handNo < HANDS) return null;
    const best = Math.max(...s.score);
    return { winners: range(4).filter((x) => s.score[x] === best), text: `En yüksek puan: ${best}` };
  },
  bot(s, seat, rng) {
    if (s.round) return null;
    if (!s.game) {
      const { ceza, koz } = choices(s, seat);
      const len = (x: number) => s.hands[seat].filter((c) => suitOf(c) === x).length;
      const long = range(4).reduce((a, b) => (len(b) > len(a) ? b : a));
      return koz && (len(long) >= 5 || !ceza.length) ? { t: "sec", kind: "koz", suit: long } : { t: "sec", kind: pick(ceza, rng) };
    }
    return { t: "kart", c: botCard(s, seat, trumpOf(s), s.game.kind === "koz", s.game.kind === "koz", () => false, rng) };
  },
};
