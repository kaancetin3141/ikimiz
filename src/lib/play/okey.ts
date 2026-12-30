import { z } from "zod";
import { after, ORDER } from "./ihale";
import { type GameDef, must, pick, range, type Rng, shuffled, sum } from "./types";

// 101 Okey. Taş numarası 0-103: renk ve sayı iki takım; 104 ve 105 sahte okey.
export const FAKE = 104;
const NEED = 101;
const NEED_PAIRS = 5;
const HANDS = 3;

export interface Face {
  c: number;
  n: number;
}
export interface Meld {
  kind: "seri" | "grup" | "cift";
  tiles: number[];
  faces: Face[];
}
const raw = (id: number): Face => ({ c: Math.floor(id / 13) % 4, n: (id % 13) + 1 });
const same = (a: Face, b: Face) => a.c === b.c && a.n === b.n;
export const isWild = (id: number, okey: Face) => id < FAKE && same(raw(id), okey);
/** Taşın değeri: sahte okey, okey taşının yerine geçer */
export const faceOf = (id: number, okey: Face): Face => (id >= FAKE ? okey : raw(id));
const value = (melds: Meld[]) => sum(melds.flatMap((m) => m.faces.map((f) => f.n)));

interface Pattern {
  kind: "seri" | "grup";
  faces: Face[];
  use: (Face | null)[]; // null: okey ile doldurulur
}

/** Eldeki taşlarla kurulabilecek, toplamı en yüksek ayrık perler */
export function bestMelds(hand: number[], okey: Face): Meld[] {
  const wild = hand.filter((t) => isWild(t, okey));
  const stock: number[][] = range(4 * 13).map(() => []);
  const at = (c: number, n: number) => (n - 1) * 4 + c; // sayı sırasına göre tarama
  for (const t of hand) if (!isWild(t, okey)) stock[at(faceOf(t, okey).c, faceOf(t, okey).n)].push(t);
  const count = stock.map((x) => x.length);

  const memo = new Map<string, { v: number; p: Pattern | null; skip: boolean }>();
  let nodes = 0;
  const solve = (from: number, w: number): number => {
    let i = from;
    while (i < 52 && !count[i]) i++;
    if (i >= 52) return 0;
    const key = `${i}|${w}|${count.slice(i).join("")}`;
    const hit = memo.get(key);
    if (hit) return hit.v;
    if (++nodes > 60_000) return 0;
    const n = Math.floor(i / 4) + 1;
    const c = i % 4;
    const cands: Pattern[] = [];
    // Seri: bu taş ilk gerçek taş; öncesi ancak okeyle dolar
    for (let len = 3; len <= 5; len++)
      for (let start = Math.max(1, n - w); start <= n; start++) {
        if (start + len - 1 > 13 || start + len - 1 < n) continue;
        const faces = range(len).map((k) => ({ c, n: start + k }));
        const use = faces.map((f) => (f.n >= n && count[at(f.c, f.n)] ? f : null));
        if (use.filter((u) => !u).length <= w) cands.push({ kind: "seri", faces, use });
      }
    // Grup: aynı sayı, farklı renk
    const others = range(4).filter((x) => x !== c);
    for (let mask = 1; mask < 8; mask++) {
      const cs = others.filter((_, k) => mask & (1 << k));
      if (cs.length < 2) continue;
      const faces = [c, ...cs].map((x) => ({ c: x, n }));
      const use = faces.map((f) => (count[at(f.c, f.n)] ? f : null));
      if (use.filter((u) => !u).length <= w) cands.push({ kind: "grup", faces, use });
    }
    count[i]--;
    let best = { v: solve(i, w), p: null as Pattern | null, skip: true };
    count[i]++;
    for (const p of cands) {
      const real = p.use.filter((u): u is Face => !!u);
      real.forEach((f) => count[at(f.c, f.n)]--);
      const v = p.faces.reduce((a, f) => a + f.n, 0) + solve(i, w - (p.use.length - real.length));
      real.forEach((f) => count[at(f.c, f.n)]++);
      if (v > best.v) best = { v, p, skip: false };
    }
    memo.set(key, best);
    return best.v;
  };

  solve(0, wild.length);
  const out: Meld[] = [];
  let i = 0;
  let w = wild.length;
  for (;;) {
    while (i < 52 && !count[i]) i++;
    const m = i < 52 ? memo.get(`${i}|${w}|${count.slice(i).join("")}`) : undefined;
    if (!m) break;
    if (!m.p) {
      count[i]--;
      stock[i].pop();
      continue;
    }
    const tiles = m.p.use.map((u) => {
      if (!u) {
        w--;
        return wild.pop()!;
      }
      count[at(u.c, u.n)]--;
      return stock[at(u.c, u.n)].pop()!;
    });
    out.push({ kind: m.p.kind, tiles, faces: m.p.faces });
  }
  return out;
}

export function bestPairs(hand: number[], okey: Face): Meld[] {
  const wild = hand.filter((t) => isWild(t, okey));
  const by = new Map<string, number[]>();
  for (const t of hand) {
    if (isWild(t, okey)) continue;
    const f = faceOf(t, okey);
    const k = `${f.c}-${f.n}`;
    by.set(k, [...(by.get(k) ?? []), t]);
  }
  const out: Meld[] = [];
  const single: number[] = [];
  for (const ts of by.values()) {
    if (ts.length > 1) out.push({ kind: "cift", tiles: ts.slice(0, 2), faces: [faceOf(ts[0], okey), faceOf(ts[0], okey)] });
    if (ts.length % 2) single.push(ts[ts.length - 1]);
  }
  while (wild.length && single.length) {
    const t = single.pop()!;
    out.push({ kind: "cift", tiles: [t, wild.pop()!], faces: [faceOf(t, okey), faceOf(t, okey)] });
  }
  return out;
}

/** Taş yerdeki pere işlenebiliyorsa yeni per, yoksa null */
export function extend(m: Meld, tile: number, okey: Face): Meld | null {
  const w = isWild(tile, okey);
  const f = faceOf(tile, okey);
  if (m.kind === "cift") return null;
  if (m.kind === "grup") {
    if (m.faces.length > 3) return null;
    const c = range(4).find((x) => !m.faces.some((y) => y.c === x))!;
    return w || (f.n === m.faces[0].n && f.c === c) ? { ...m, tiles: [...m.tiles, tile], faces: [...m.faces, { c, n: m.faces[0].n }] } : null;
  }
  const lo = m.faces[0];
  const hi = m.faces[m.faces.length - 1];
  if (hi.n < 13 && (w || same(f, { c: hi.c, n: hi.n + 1 }))) return { ...m, tiles: [...m.tiles, tile], faces: [...m.faces, { c: hi.c, n: hi.n + 1 }] };
  if (lo.n > 1 && (w || same(f, { c: lo.c, n: lo.n - 1 }))) return { ...m, tiles: [tile, ...m.tiles], faces: [{ c: lo.c, n: lo.n - 1 }, ...m.faces] };
  return null;
}

/** Bitmek için elde atılacak bir taş kalmalı */
function keepOne(hand: number[], melds: Meld[]): Meld[] {
  if (melds.flatMap((m) => m.tiles).length < hand.length) return melds;
  const long = melds.findIndex((m) => m.tiles.length > 3);
  if (long >= 0) return melds.map((m, i) => (i === long ? { ...m, tiles: m.tiles.slice(0, -1), faces: m.faces.slice(0, -1) } : m));
  return melds.slice(1);
}

/** Masada olanlar, sırasıyla: tahta botların hamlelerini bununla tek tek gösterir. Çekilen taşın kendisi yazılmaz. */
export interface OkeyEvent {
  k: "cek" | "al" | "ac" | "indir" | "isle" | "at";
  seat: number;
  /** Hamleden sonra elinde kalan taş sayısı */
  left: number;
  opened: null | "seri" | "cift";
  tile?: number;
  /** Yere inen ya da büyüyen perler ve yerleri */
  put?: { i: number; m: Meld & { by: number } }[];
}

interface S {
  /** Bu elin olayları; bu özellikten önce açılmış masalarda yok */
  ev?: OkeyEvent[];
  okey: Face;
  indicator: number;
  deck: number[];
  hands: number[][];
  discards: number[][];
  table: (Meld & { by: number })[];
  opened: (null | "seri" | "cift")[];
  turn: number;
  drawn: boolean;
  starter: number;
  handNo: number;
  score: number[];
  round: { finisher: number | null; pts: number[]; how: string } | null;
  log: string | null;
}
type M = { t: "cek" } | { t: "al" } | { t: "ac"; cift: boolean } | { t: "indir" } | { t: "isle"; tile: number; m: number } | { t: "at"; tile: number } | { t: "devam" };

export interface OkeyView {
  okey: Face;
  indicator: number;
  hand: number[];
  deck: number;
  others: { seat: number; count: number; opened: null | "seri" | "cift" }[];
  /** Koltuk sırasına göre herkesin son attığı taş */
  tops: (number | null)[];
  table: (Meld & { by: number })[];
  opened: null | "seri" | "cift";
  turn: number;
  myTurn: boolean;
  drawn: boolean;
  from: number;
  canTake: boolean;
  /** Eldeki en iyi dizilim: ekranda gruplu gösterilir */
  melds: number[][];
  points: number;
  pairs: number;
  score: number[];
  handNo: number;
  handCount: number;
  round: S["round"];
  ev: OkeyEvent[];
  log: string | null;
}

const before = (seat: number) => ORDER[(ORDER.indexOf(seat) + 3) % 4];
const topOf = (s: S, seat: number) => s.discards[seat].at(-1) ?? null;

function deal(s: S, rng: Rng) {
  let d = shuffled(range(106), rng);
  while (d[0] >= FAKE) d = shuffled(range(106), rng);
  const ind = raw(d[0]);
  const hands = range(4).map((i) => d.slice(1 + i * 21, 22 + i * 21));
  hands[s.starter].push(d[85]);
  Object.assign(s, {
    indicator: d[0], okey: { c: ind.c, n: ind.n === 13 ? 1 : ind.n + 1 }, hands, deck: d.slice(86), discards: [[], [], [], []],
    table: [], opened: [null, null, null, null], turn: s.starter, drawn: true, round: null, log: null, ev: [],
  });
}

const HAND = 21;
export interface OkeyScene {
  deck: number;
  counts: number[];
  opened: (null | "seri" | "cift")[];
  /** Her koltuğun son attığı taşlar, en üstteki sonda */
  piles: number[][];
  table: (Meld & { by: number })[];
  turn: number;
  drawn: boolean;
}
/** Masanın ilk `k` olaydan sonraki hali */
export function okeyAt(v: OkeyView, seat: number, k: number): OkeyScene {
  const starter = v.ev[0]?.seat ?? v.turn;
  const s: OkeyScene = { deck: 105 - 4 * HAND - 1, counts: range(4).map((x) => (x === starter ? HAND + 1 : HAND)), opened: [null, null, null, null], piles: [[], [], [], []], table: [], turn: starter, drawn: true };
  for (const e of v.ev.slice(0, k)) {
    if (e.k === "cek") s.deck--;
    if (e.k === "al") s.piles[before(e.seat)].pop();
    s.drawn = e.k !== "at";
    if (e.k === "at") s.piles[e.seat].push(e.tile!);
    s.turn = e.k === "at" ? after(e.seat) : e.seat;
    s.counts[e.seat] = e.left;
    s.opened[e.seat] = e.opened;
    for (const p of e.put ?? []) s.table[p.i] = p.m;
  }
  if (k < v.ev.length) return s;
  // Son hal her zaman sunucunun söylediği: eski masalarda olay listesi boştur
  const of = (x: number) => v.others.find((o) => o.seat === x);
  return {
    deck: v.deck,
    counts: range(4).map((x) => of(x)?.count ?? v.hand.length),
    opened: range(4).map((x) => (x === seat ? v.opened : (of(x)?.opened ?? null))),
    piles: range(4).map((x) => (v.tops[x] === null ? [] : s.piles[x].length ? s.piles[x] : [v.tops[x]])),
    table: v.table,
    turn: v.turn,
    drawn: v.drawn,
  };
}

function endHand(s: S, finisher: number | null, withOkey: boolean) {
  const k = withOkey ? 2 : 1;
  const pts = range(4).map((x) => {
    if (x === finisher) return -101 * k;
    if (!s.opened[x]) return 202 * k;
    const rest = sum(s.hands[x].map((t) => (isWild(t, s.okey) ? 101 : faceOf(t, s.okey).n)));
    return rest * k * (s.opened[x] === "cift" ? 2 : 1);
  });
  s.score = s.score.map((n, i) => n + pts[i]);
  s.round = { finisher, pts, how: finisher === null ? "Taşlar bitti" : withOkey ? "Okey atarak bitti" : "El bitti" };
}

const take = (hand: number[], tiles: number[]) => hand.filter((t) => !tiles.includes(t));

function lay(s: S, seat: number, melds: Meld[]) {
  s.hands[seat] = take(s.hands[seat], melds.flatMap((m) => m.tiles));
  s.table.push(...melds.map((m) => ({ ...m, by: seat })));
}

function opening(hand: number[], okey: Face, cift: boolean): Meld[] | null {
  const melds = keepOne(hand, cift ? bestPairs(hand, okey) : bestMelds(hand, okey));
  return (cift ? melds.length >= NEED_PAIRS : value(melds) >= NEED) ? melds : null;
}

/** Atılan taş alınınca hemen kullanılmalı: açarken, yeni perde ya da işlenerek */
function usageOf(s: S, seat: number, tile: number): (() => void) | null {
  const hand = [...s.hands[seat], tile];
  if (!s.opened[seat]) {
    for (const cift of [false, true]) {
      const m = opening(hand, s.okey, cift);
      if (m?.some((x) => x.tiles.includes(tile)))
        return () => {
          s.hands[seat] = hand;
          s.opened[seat] = cift ? "cift" : "seri";
          lay(s, seat, m);
        };
    }
    return null;
  }
  for (const [i, m] of s.table.entries()) {
    const x = extend(m, tile, s.okey);
    if (x) return () => void (s.table[i] = { ...x, by: m.by });
  }
  const melds = keepOne(hand, s.opened[seat] === "cift" ? bestPairs(hand, s.okey) : bestMelds(hand, s.okey)).filter((x) => x.tiles.includes(tile));
  return melds.length
    ? () => {
        s.hands[seat] = hand;
        lay(s, seat, melds);
      }
    : null;
}

function apply(s: S, seat: number, m: M, rng: Rng): void {
  if (m.t === "devam") {
    must(s.round, "El sürüyor");
    s.handNo++;
    s.starter = after(s.starter);
    deal(s, rng);
    return;
  }
  must(!s.round, "El bitti");
  const hand = s.hands[seat];
  if (m.t === "cek" || m.t === "al") {
    must(!s.drawn, "Bu tur taş aldın, şimdi bir taş at");
    s.log = null;
    if (m.t === "cek") hand.push(s.deck.pop()!);
    else {
      const pile = s.discards[before(seat)];
      const tile = pile.at(-1);
      must(tile !== undefined, "Alınacak taş yok");
      const play = usageOf(s, seat, tile);
      must(play, "Atılan taşı ancak hemen kullanabiliyorsan alabilirsin");
      pile.pop();
      play();
    }
    s.drawn = true;
    return;
  }
  must(s.drawn, "Önce taş çek");
  if (m.t === "ac") {
    must(!s.opened[seat], "Elini açtın");
    const melds = opening(hand, s.okey, m.cift);
    must(melds, m.cift ? "En az 5 çift gerekiyor" : "Perlerin toplamı 101 olmalı");
    s.opened[seat] = m.cift ? "cift" : "seri";
    lay(s, seat, melds);
    return;
  }
  if (m.t === "indir") {
    must(s.opened[seat], "Önce elini açmalısın");
    const melds = keepOne(hand, s.opened[seat] === "cift" ? bestPairs(hand, s.okey) : bestMelds(hand, s.okey));
    must(melds.length, "İndirilecek per yok");
    lay(s, seat, melds);
    return;
  }
  must(hand.includes(m.tile), "Bu taş elinde yok");
  if (m.t === "isle") {
    must(s.opened[seat], "Önce elini açmalısın");
    must(hand.length > 1, "Son taşını atarak bitirmelisin");
    const target = s.table[m.m];
    const x = target && extend(target, m.tile, s.okey);
    must(x, "Bu taş o pere işlenmez");
    s.table[m.m] = { ...x, by: target.by };
    s.hands[seat] = take(hand, [m.tile]);
    return;
  }
  s.hands[seat] = take(hand, [m.tile]);
  s.discards[seat].push(m.tile);
  if (!s.hands[seat].length) return endHand(s, seat, isWild(m.tile, s.okey));
  s.turn = after(seat);
  s.drawn = false;
  if (!s.deck.length) endHand(s, null, false);
}

export const okey: GameDef<S, M, OkeyView> = {
  id: "okey",
  title: "101 Okey",
  seats: 4,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("cek") }),
    z.object({ t: z.literal("al") }),
    z.object({ t: z.literal("ac"), cift: z.boolean() }),
    z.object({ t: z.literal("indir") }),
    z.object({ t: z.literal("isle"), tile: z.number().int().min(0).max(105), m: z.number().int().min(0) }),
    z.object({ t: z.literal("at"), tile: z.number().int().min(0).max(105) }),
    z.object({ t: z.literal("devam") }),
  ]),
  init(rng) {
    const s = { starter: pick(ORDER, rng), handNo: 1, score: [0, 0, 0, 0] } as unknown as S;
    deal(s, rng);
    return s;
  },
  waiting: (s) => (s.round ? [0, 1] : [s.turn]),
  move(s, seat, m, rng) {
    const old = [...s.table];
    apply(s, seat, m, rng);
    if (m.t === "devam") return;
    const put = s.table.flatMap((x, i) => (x === old[i] ? [] : [{ i, m: x }]));
    s.ev?.push({ k: m.t, seat, left: s.hands[seat].length, opened: s.opened[seat], ...("tile" in m && { tile: m.tile }), ...(put.length && { put }) });
  },
  view(s, seat) {
    const melds = bestMelds(s.hands[seat], s.okey);
    const prev = before(seat);
    const top = topOf(s, prev);
    const mine = !s.round && s.turn === seat;
    return {
      okey: s.okey,
      indicator: s.indicator,
      hand: s.hands[seat],
      deck: s.deck.length,
      others: ORDER.filter((x) => x !== seat).map((x) => ({ seat: x, count: s.hands[x].length, opened: s.opened[x] })),
      tops: range(4).map((x) => topOf(s, x)),
      table: s.table,
      opened: s.opened[seat],
      turn: s.turn,
      myTurn: mine,
      drawn: s.drawn,
      from: prev,
      canTake: mine && !s.drawn && top !== null && usageOf(s, seat, top) !== null,
      melds: melds.map((m) => m.tiles),
      points: value(melds),
      pairs: bestPairs(s.hands[seat], s.okey).length,
      score: s.score,
      handNo: s.handNo,
      handCount: HANDS,
      round: s.round,
      ev: s.ev ?? [],
      log: s.log,
    };
  },
  result(s) {
    if (!s.round || s.handNo < HANDS) return null;
    const best = Math.min(...s.score);
    return { winners: range(4).filter((x) => s.score[x] === best), text: `En düşük puan: ${best}` };
  },
  bot(s, seat) {
    if (s.round) return null;
    const hand = s.hands[seat];
    if (!s.drawn) {
      const top = topOf(s, before(seat));
      return top !== null && usageOf(s, seat, top) ? { t: "al" } : { t: "cek" };
    }
    const melds = bestMelds(hand, s.okey);
    if (!s.opened[seat]) {
      if (opening(hand, s.okey, false)) return { t: "ac", cift: false };
      if (opening(hand, s.okey, true)) return { t: "ac", cift: true };
    } else {
      const more = keepOne(hand, s.opened[seat] === "cift" ? bestPairs(hand, s.okey) : melds);
      if (more.length) return { t: "indir" };
      if (hand.length > 1)
        for (const tile of hand)
          for (const [i, m] of s.table.entries()) if (extend(m, tile, s.okey)) return { t: "isle", tile, m: i };
    }
    // Perde kullanılmayan, komşusu az taş atılır; açtıysa büyük taş önce gider
    const used = new Set(melds.flatMap((m) => m.tiles));
    const loose = hand.filter((t) => !used.has(t) && !isWild(t, s.okey));
    const pool = loose.length ? loose : hand;
    const near = (t: number) => {
      const f = faceOf(t, s.okey);
      return hand.filter((x) => {
        const g = faceOf(x, s.okey);
        return x !== t && ((g.c === f.c && Math.abs(g.n - f.n) <= 2 && g.n !== f.n) || (g.n === f.n && g.c !== f.c));
      }).length;
    };
    const cost = (t: number) => (s.opened[seat] ? -faceOf(t, s.okey).n : near(t) * 4 + faceOf(t, s.okey).n * 0.2);
    return { t: "at", tile: pool.reduce((a, b) => (cost(b) < cost(a) ? b : a)) };
  },
};
