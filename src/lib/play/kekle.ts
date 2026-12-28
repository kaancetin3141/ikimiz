import { z } from "zod";
import { BLUFFS } from "@/lib/content/play-content";
import { type GameDef, must, plain, shuffled } from "./types";

const ROUNDS = 6;

interface Card {
  q: string;
  a: string;
  decoys: string[];
  why: string;
}
interface S {
  cards: Card[];
  i: number;
  lies: (string | null)[];
  options: { text: string; by: number }[]; // by: koltuk, -1 gerçek, -2 uygulamanın yanıltması
  picks: (number | null)[];
  phase: "yaz" | "bul" | "sonuc";
  score: number[];
  joker: boolean[];
}
type M = { t: "yaz"; text: string } | { t: "joker" } | { t: "bul"; o: number } | { t: "devam" };

export interface KekleView {
  phase: S["phase"];
  no: number;
  total: number;
  double: boolean;
  q: string;
  myLie: string | null;
  otherReady: boolean;
  joker: boolean;
  options: { text: string; mine: boolean }[];
  myPick: number | null;
  reveal: { answer: string; why: string; by: ("ben" | "o" | "gercek" | "uygulama")[]; otherPick: number } | null;
  score: [number, number];
}

function toFind(s: S, rng: () => number) {
  if (s.lies.includes(null)) return;
  const card = s.cards[s.i];
  const used = new Set([plain(card.a), ...s.lies.map((x) => plain(x!))]);
  const decoy = card.decoys.find((d) => !used.has(plain(d)));
  s.options = shuffled(
    [{ text: card.a, by: -1 }, ...s.lies.map((text, by) => ({ text: text!, by })), ...(decoy ? [{ text: decoy, by: -2 }] : [])],
    rng
  );
  s.phase = "bul";
}

export const kekle: GameDef<S, M, KekleView> = {
  id: "kekle",
  title: "Kekle",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("yaz"), text: z.string().trim().min(1).max(60) }),
    z.object({ t: z.literal("joker") }),
    z.object({ t: z.literal("bul"), o: z.number().int().min(0).max(5) }),
    z.object({ t: z.literal("devam") }),
  ]),
  init: (rng) => ({
    cards: shuffled(BLUFFS, rng).slice(0, ROUNDS).map((b) => ({ ...b, decoys: shuffled(b.decoys, rng) })),
    i: 0, lies: [null, null], options: [], picks: [null, null], phase: "yaz", score: [0, 0], joker: [true, true],
  }),
  waiting: (s) => (s.phase === "sonuc" ? [0, 1] : [0, 1].filter((x) => (s.phase === "yaz" ? s.lies : s.picks)[x] === null)),
  move(s, seat, m, rng) {
    const card = s.cards[s.i];
    if (m.t === "devam") {
      must(s.phase === "sonuc", "Tur sürüyor");
      Object.assign(s, { i: s.i + 1, lies: [null, null], picks: [null, null], options: [], phase: "yaz" });
      return;
    }
    if (m.t === "bul") {
      must(s.phase === "bul" && s.picks[seat] === null, "Şu an seçim yapılamaz");
      must(s.options[m.o], "Böyle bir seçenek yok");
      must(s.options[m.o].by !== seat, "Kendi uydurduğunu seçemezsin");
      s.picks[seat] = m.o;
      if (s.picks.includes(null)) return;
      const k = s.i === s.cards.length - 1 ? 2 : 1;
      s.picks.forEach((o, who) => {
        const by = s.options[o!].by;
        if (by === -1) s.score[who] += k;
        else if (by >= 0) s.score[by] += 2 * k;
      });
      s.phase = "sonuc";
      return;
    }
    must(s.phase === "yaz" && s.lies[seat] === null, "Cevabını yazdın");
    let text: string;
    if (m.t === "joker") {
      must(s.joker[seat], "Joker hakkını kullandın");
      s.joker[seat] = false;
      const taken = plain(s.lies[1 - seat] ?? "");
      text = card.decoys.find((d) => plain(d) !== taken)!;
      card.decoys = card.decoys.filter((d) => d !== text);
    } else text = m.text;
    must(plain(text) !== plain(card.a), "Gerçek cevabı yazdın! Başka bir şey uydur");
    must(plain(text) && plain(text) !== plain(s.lies[1 - seat] ?? ""), "Bu cevap alındı, başka bir şey uydur");
    s.lies[seat] = text;
    toFind(s, rng);
  },
  view(s, seat) {
    const i = Math.min(s.i, s.cards.length - 1);
    const card = s.cards[i];
    return {
      phase: s.phase,
      no: i + 1,
      total: s.cards.length,
      double: i === s.cards.length - 1,
      q: card.q,
      myLie: s.lies[seat],
      otherReady: (s.phase === "yaz" ? s.lies : s.picks)[1 - seat] !== null,
      joker: s.joker[seat],
      options: s.options.map((o) => ({ text: o.text, mine: o.by === seat })),
      myPick: s.picks[seat],
      reveal:
        s.phase === "sonuc"
          ? {
              answer: card.a,
              why: card.why,
              by: s.options.map((o) => (o.by === -1 ? "gercek" : o.by === -2 ? "uygulama" : o.by === seat ? "ben" : "o")),
              otherPick: s.picks[1 - seat]!,
            }
          : null,
      score: [s.score[seat], s.score[1 - seat]],
    };
  },
  result(s) {
    if (s.i < s.cards.length) return null;
    const [a, b] = s.score;
    return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Puan: ${Math.max(a, b)} - ${Math.min(a, b)}` };
  },
  bot(s, seat, rng) {
    if (s.phase === "sonuc") return null;
    if (s.phase === "yaz") {
      const taken = plain(s.lies[1 - seat] ?? "");
      return { t: "yaz", text: s.cards[s.i].decoys.find((d) => plain(d) !== taken)! };
    }
    const opts = s.options.map((o, i) => ({ i, by: o.by })).filter((o) => o.by !== seat);
    return { t: "bul", o: opts[Math.floor(rng() * opts.length)].i };
  },
};
