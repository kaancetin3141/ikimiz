import { z } from "zod";
import { CITY_COLUMNS, CITY_LETTERS, OBJECTION_TOPICS } from "@/lib/content/play-content";
import { type GameDef, must, plain, type Rng, shuffled } from "./types";

// İki yazma oyunu: İtiraz Var (konuya uyan her şeyi yaz) ve İsim Şehir (harfle başlayan kelimeler).
// Süre telefonda sayılır; geç kalan listeyi sunucu bekleme payından sonra kabul etmez.
const GRACE_MS = 15_000;

interface Entry {
  text: string;
  col: number;
  no: boolean;
}
interface S {
  mode: "itiraz" | "sehir";
  rounds: { title: string; letter?: string }[];
  cols: string[];
  secs: number;
  i: number;
  endsAt: number;
  lists: (Entry[] | null)[];
  okd: boolean[];
  score: number[];
  history: number[][];
}
type M = { t: "liste"; items: { text: string; col: number }[] } | { t: "itiraz"; k: number } | { t: "tamam" };

export interface YaziView {
  mode: S["mode"];
  title: string;
  letter: string | null;
  cols: string[];
  no: number;
  total: number;
  endsAt: number;
  /** Partner bitirdiyse İsim Şehir'de süre kısalır */
  phase: "yaz" | "bekle" | "oyla";
  otherDone: boolean;
  mine: { text: string; col: number; no: boolean; pts: number }[];
  theirs: { text: string; col: number; no: boolean; pts: number }[];
  iOk: boolean;
  score: [number, number];
}

const both = (s: S) => s.lists.every((l) => l !== null);

function points(s: S, seat: number, e: Entry): number {
  if (e.no) return 0;
  if (s.mode === "itiraz") return 1;
  const other = s.lists[1 - seat]?.find((x) => x.col === e.col && !x.no);
  return !other ? 15 : plain(other.text) === plain(e.text) ? 5 : 10;
}

function begin(s: S, now: number) {
  s.endsAt = now + s.secs * 1000;
  s.lists = [null, null];
  s.okd = [false, false];
}

function make(id: string, title: string, setup: (opts: Record<string, string>, rng: Rng) => Pick<S, "mode" | "rounds" | "cols" | "secs">): GameDef<S, M, YaziView> {
  return {
    id,
    title,
    seats: 2,
    schema: z.discriminatedUnion("t", [
      z.object({ t: z.literal("liste"), items: z.array(z.object({ text: z.string().trim().max(40), col: z.number().int().min(0).max(9) })).max(30) }),
      z.object({ t: z.literal("itiraz"), k: z.number().int().min(0).max(29) }),
      z.object({ t: z.literal("tamam") }),
    ]),
    init(rng, opts, now) {
      const s: S = { ...setup(opts, rng), i: 0, endsAt: 0, lists: [], okd: [], score: [0, 0], history: [] };
      begin(s, now);
      return s;
    },
    waiting: (s) => (both(s) ? [0, 1].filter((x) => !s.okd[x]) : [0, 1].filter((x) => s.lists[x] === null)),
    move(s, seat, m, _rng, now) {
      if (m.t === "liste") {
        must(s.lists[seat] === null, "Listeni gönderdin");
        const late = now > s.endsAt + GRACE_MS;
        const seen = new Set<string>();
        const letter = s.rounds[s.i].letter;
        s.lists[seat] = (late ? [] : m.items)
          .filter(({ text, col }) => {
            const key = s.mode === "sehir" ? String(col) : plain(text);
            if (!plain(text) || seen.has(key) || (s.mode === "sehir" && col >= s.cols.length)) return false;
            // İsim Şehir'de yanlış harfle başlayan kelime baştan düşer
            if (letter && text.toLocaleUpperCase("tr-TR")[0] !== letter) return false;
            seen.add(key);
            return true;
          })
          .map(({ text, col }) => ({ text, col, no: false }));
        // Partner bitirince diğerine en çok 10 saniye kalır
        if (s.mode === "sehir" && !both(s)) s.endsAt = Math.min(s.endsAt, now + 10_000);
        return;
      }
      must(both(s), "Listeler henüz açılmadı");
      if (m.t === "itiraz") {
        const e = s.lists[1 - seat]![m.k];
        must(e, "Böyle bir kelime yok");
        e.no = !e.no;
        // Aynı kelimeyi iki taraf da yazdıysa karar ikisine de uygulanır
        s.lists[seat]!.filter((x) => x.col === e.col && plain(x.text) === plain(e.text)).forEach((x) => (x.no = e.no));
        s.okd = [false, false];
        return;
      }
      s.okd[seat] = true;
      if (!s.okd.every(Boolean)) return;
      const got = [0, 1].map((x) => s.lists[x]!.reduce((a, e) => a + points(s, x, e), 0));
      s.history.push(got);
      s.score = s.score.map((n, x) => n + got[x]);
      s.i++;
      if (s.i < s.rounds.length) begin(s, now);
    },
    view(s, seat) {
      const i = Math.min(s.i, s.rounds.length - 1);
      const open = both(s);
      const show = (x: number) => (open || x === seat ? (s.lists[x] ?? []) : []).map((e) => ({ ...e, pts: open ? points(s, x, e) : 0 }));
      return {
        mode: s.mode,
        title: s.rounds[i].title,
        letter: s.rounds[i].letter ?? null,
        cols: s.cols,
        no: i + 1,
        total: s.rounds.length,
        endsAt: s.endsAt,
        phase: open ? "oyla" : s.lists[seat] ? "bekle" : "yaz",
        otherDone: s.lists[1 - seat] !== null,
        mine: show(seat),
        theirs: show(1 - seat),
        iOk: s.okd[seat],
        score: [s.score[seat], s.score[1 - seat]],
      };
    },
    result(s) {
      if (s.i < s.rounds.length) return null;
      const [a, b] = s.score;
      return { winners: a === b ? [] : [a > b ? 0 : 1], text: `Puan: ${Math.max(a, b)} - ${Math.min(a, b)}` };
    },
    bot: () => null,
  };
}

export const itiraz = make("itiraz", "İtiraz Var!", (o, rng) => ({
  mode: "itiraz",
  rounds: shuffled(OBJECTION_TOPICS, rng).slice(0, 3).map((title) => ({ title })),
  cols: [],
  secs: o.sure === "90" ? 90 : o.sure === "45" ? 45 : 60,
}));
export const isimSehir = make("isim-sehir", "İsim Şehir", (_, rng) => {
  const letters = shuffled(CITY_LETTERS, rng).slice(0, 4);
  return { mode: "sehir", rounds: letters.map((letter) => ({ title: `${letter} harfi`, letter })), cols: CITY_COLUMNS, secs: 90 };
});
