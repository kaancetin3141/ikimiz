import { z } from "zod";
import { DATE_LEVELS, PRICE_QUESTIONS, PRICE_TIERS } from "@/lib/content/play-content";
import { GUESS_PACKS, GUESS_QUESTIONS } from "@/lib/content/games-more";
import { type GameDef, must, type Rng, shuffled } from "./types";

// Üç oyunun ortak kuralı: hedef kişi gerçek cevabını gizlice seçer, diğeri tahmin eder.
interface Q {
  q: string;
  o: string[];
}
interface S {
  qs: Q[];
  i: number;
  first: number;
  picks: (number | null)[];
  hits: number[];
  asked: number[];
  shown: boolean;
  points: number;
}
type M = { t: "sec"; o: number } | { t: "devam" };

export interface TahminView {
  q: string;
  o: string[];
  no: number;
  total: number;
  iAmTarget: boolean;
  myPick: number | null;
  otherReady: boolean;
  reveal: { target: number; guess: number } | null;
  score: [number, number];
}

const target = (s: S) => (s.first + s.i) % 2;

function make(id: string, title: string, points: number, load: (opts: Record<string, string>, rng: Rng) => Q[]): GameDef<S, M, TahminView> {
  return {
    id,
    title,
    seats: 2,
    schema: z.discriminatedUnion("t", [z.object({ t: z.literal("sec"), o: z.number().int().min(0).max(7) }), z.object({ t: z.literal("devam") })]),
    init: (rng, opts) => ({ qs: load(opts, rng), i: 0, first: rng() < 0.5 ? 0 : 1, picks: [null, null], hits: [0, 0], asked: [0, 0], shown: false, points }),
    waiting: (s) => (s.shown ? [0, 1] : [0, 1].filter((x) => s.picks[x] === null)),
    move(s, seat, m) {
      if (m.t === "devam") {
        must(s.shown, "Cevaplar henüz açılmadı");
        s.i++;
        s.picks = [null, null];
        s.shown = false;
        return;
      }
      must(!s.shown && s.picks[seat] === null, "Seçimini yaptın");
      must(m.o < s.qs[s.i].o.length, "Böyle bir seçenek yok");
      s.picks[seat] = m.o;
      if (s.picks.includes(null)) return;
      s.shown = true;
      const guesser = 1 - target(s);
      s.asked[guesser]++;
      if (s.picks[0] === s.picks[1]) s.hits[guesser]++;
    },
    view(s, seat) {
      const i = Math.min(s.i, s.qs.length - 1);
      const t = target(s);
      return {
        ...s.qs[i],
        no: i + 1,
        total: s.qs.length,
        iAmTarget: t === seat,
        myPick: s.picks[seat],
        otherReady: s.picks[1 - seat] !== null,
        reveal: s.shown ? { target: s.picks[t]!, guess: s.picks[1 - t]! } : null,
        score: [s.hits[seat] * s.points, s.hits[1 - seat] * s.points],
      };
    },
    result(s) {
      if (s.i < s.qs.length) return null;
      const [a, b] = s.hits;
      return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Uyumunuz yüzde ${Math.round(((a + b) / s.qs.length) * 100)}` };
    },
    bot: () => null, // kişisel sorular bota karşı oynanmaz
  };
}

const evenSlice = (qs: Q[], rng: Rng, n: number) => shuffled(qs, rng).slice(0, n);

export const secer = make("secer", "Hangisini Seçer?", 100, (o, rng) =>
  evenSlice(
    GUESS_QUESTIONS.filter((q) => !GUESS_PACKS.some((p) => p.id === o.paket) || q.pack === o.paket).map((q) => ({ q: q.question, o: q.options })),
    rng,
    o.uzunluk === "uzun" ? 20 : 10
  )
);
export const dateOyunu = make("date-oyunu", "Date Oyunu", 200, (o, rng) => evenSlice((DATE_LEVELS.find((l) => l.id === o.paket) ?? DATE_LEVELS[0]).questions, rng, 10));
export const kacPara = make("kac-para", "Kaç Paraya?", 100, (_, rng) => evenSlice(PRICE_QUESTIONS.map((q) => ({ q, o: PRICE_TIERS })), rng, 10));
