import { z } from "zod";
import { type GameDef, must, pick } from "./types";

// Çağlar Boyu Savaş: gerçek zamanlı. Süreyi sunucu işler, telefonlar durumu sık sık sorar.
export const LANE = 1000;
const STEP = 100; // ms
const MAX_GAP = 5000; // kimse bakmıyorsa oyun bekler
const OVERTIME = 7 * 60_000;

export const ERAS = ["Taş Çağı", "Antik Çağ", "Orta Çağ", "Sanayi Çağı", "Gelecek"] as const;
export type UnitKind = "hizli" | "menzilli" | "agir" | "kusatma";
export const UNITS: Record<UnitKind, { names: string[]; cost: number; hp: number; dmg: number; range: number; speed: number; beats: UnitKind | null }> = {
  hizli: { names: ["Koşucu", "Süvari", "Akıncı", "Motosikletli", "Uçan kaykaylı"], cost: 20, hp: 70, dmg: 12, range: 28, speed: 75, beats: "menzilli" },
  menzilli: { names: ["Taşçı", "Okçu", "Tatar yaycı", "Tüfekli", "Lazerci"], cost: 30, hp: 50, dmg: 13, range: 150, speed: 48, beats: "agir" },
  agir: { names: ["Sopalı", "Kalkanlı", "Şövalye", "Zırhlı araç", "Robot"], cost: 45, hp: 190, dmg: 14, range: 30, speed: 34, beats: "hizli" },
  kusatma: { names: ["Koçbaşı", "Mancınık", "Trebuşe", "Top", "Plazma topu"], cost: 65, hp: 90, dmg: 9, range: 190, speed: 26, beats: null },
};
const scale = (era: number) => 1.45 ** era;
export const castleMax = (era: number) => Math.round(500 * 1.35 ** era);
export const xpNeed = (era: number) => Math.round(260 * 2.1 ** era);
export const unitCost = (k: UnitKind, era: number) => Math.round(UNITS[k].cost * 1.25 ** era);
export const towerCost = (level: number) => 60 + level * 70;
const SPECIAL_MS = 60_000;

interface Unit {
  id: number;
  k: UnitKind;
  era: number;
  hp: number;
  max: number;
  x: number; // kendi kalesinden uzaklık
}
interface Side {
  hp: number;
  gold: number;
  xp: number;
  era: number;
  tower: number;
  special: number; // hazır olacağı oyun anı
  cool: number;
  units: Unit[];
}
interface S {
  at: number;
  t: number;
  id: number;
  sides: [Side, Side];
  boom: { seat: number; t: number } | null;
}
type M = { t: "asker"; k: UnitKind } | { t: "cag" } | { t: "kule" } | { t: "ozel" };

export interface KaleSide {
  hp: number;
  max: number;
  era: number;
  tower: number;
  units: { id: number; k: UnitKind; era: number; hp: number; x: number }[];
}
export interface KaleView {
  me: KaleSide & { gold: number; xp: number; xpNeed: number | null; special: number; towerCost: number };
  other: KaleSide;
  t: number;
  overtime: boolean;
  boom: { mine: boolean; t: number } | null;
}

const side = (): Side => ({ hp: castleMax(0), gold: 60, xp: 0, era: 0, tower: 0, special: SPECIAL_MS / 2, cool: 0, units: [] });

function hurt(s: S, by: number, u: Unit, dmg: number) {
  const before = u.hp;
  u.hp -= dmg;
  if (before > 0 && u.hp <= 0) {
    const prize = unitCost(u.k, u.era);
    s.sides[by].gold += prize * 0.5;
    s.sides[by].xp += prize;
    s.sides[1 - by].xp += prize * 0.45; // kaybeden de deneyim kazanır
  }
}

function stepOnce(s: S) {
  s.t += STEP;
  const dt = STEP / 1000;
  const hits: (() => void)[] = [];
  for (const seat of [0, 1]) {
    const me = s.sides[seat];
    const foe = s.sides[1 - seat];
    me.gold += (5 + me.era * 2.5) * dt;
    me.xp += 1 * dt;
    for (const [i, u] of me.units.entries()) {
      const spec = UNITS[u.k];
      const near = foe.units.reduce<Unit | null>((a, b) => (!a || b.x > a.x ? b : a), null);
      const gap = near ? LANE - near.x - u.x : Infinity;
      const dmg = spec.dmg * scale(u.era) * dt;
      if (near && gap <= spec.range) {
        const bonus = spec.beats === near.k ? 1.8 : 1;
        hits.push(() => hurt(s, seat, near, dmg * bonus));
      } else if (LANE - u.x <= spec.range + 20) {
        const k = (u.k === "kusatma" ? 3.2 : 1) * (s.t > OVERTIME ? 3 : 1);
        hits.push(() => {
          foe.hp -= dmg * k;
          me.gold += dmg * k * 0.12;
        });
      } else {
        // Öndeki arkadaşının içinden geçmez
        const ahead = me.units.slice(0, i).reduce((a, b) => (b.x > u.x && b.x < a ? b.x : a), Infinity);
        if (ahead - u.x > 26) u.x = Math.min(u.x + spec.speed * dt, LANE - 20);
      }
    }
    // Kule en öndeki düşmanı vurur
    const target = foe.units.reduce<Unit | null>((a, b) => (!a || b.x > a.x ? b : a), null);
    if (target && LANE - target.x < 230) hits.push(() => hurt(s, seat, target, (7 + me.tower * 7) * scale(me.era) * dt));
  }
  hits.forEach((h) => h());
  // Uzatmada kaleler yıpranır; meydanda geride kalan daha hızlı kaybeder, oyun böylece mutlaka biter
  if (s.t > OVERTIME) {
    const front = s.sides.map((x) => Math.max(0, ...x.units.map((u) => u.x)));
    s.sides.forEach((x, i) => (x.hp -= castleMax(x.era) * (front[i] < front[1 - i] ? 0.02 : 0.008) * dt));
  }
  for (const x of s.sides) x.units = x.units.filter((u) => u.hp > 0);
}

const over = (s: S) => s.sides.some((x) => x.hp <= 0);

export const kale: GameDef<S, M, KaleView> = {
  id: "kale",
  title: "Çağlar Boyu Savaş",
  seats: 2,
  schema: z.discriminatedUnion("t", [
    z.object({ t: z.literal("asker"), k: z.enum(["hizli", "menzilli", "agir", "kusatma"]) }),
    z.object({ t: z.literal("cag") }),
    z.object({ t: z.literal("kule") }),
    z.object({ t: z.literal("ozel") }),
  ]),
  init: (_r, _o, now) => ({ at: now, t: 0, id: 1, sides: [side(), side()], boom: null }),
  waiting: () => [0, 1],
  tick(s, now) {
    const n = Math.floor(Math.min(now - s.at, MAX_GAP) / STEP);
    if (now - s.at > MAX_GAP) s.at = now;
    else s.at += Math.max(0, n) * STEP;
    for (let i = 0; i < n && !over(s); i++) stepOnce(s);
  },
  move(s, seat, m) {
    const me = s.sides[seat];
    if (m.t === "asker") {
      const cost = unitCost(m.k, me.era);
      must(me.gold >= cost, "Altının yetmiyor");
      must(me.units.length < 14, "Meydan dolu, biraz bekle");
      must(s.t >= me.cool, "Asker hazırlanıyor");
      me.gold -= cost;
      me.cool = s.t + 700;
      const hp = UNITS[m.k].hp * scale(me.era);
      me.units.push({ id: s.id++, k: m.k, era: me.era, hp, max: hp, x: 0 });
    } else if (m.t === "cag") {
      must(me.era < ERAS.length - 1, "Son çağdasın");
      must(me.xp >= xpNeed(me.era), "Deneyimin yetmiyor");
      me.xp -= xpNeed(me.era);
      me.era++;
      me.hp += castleMax(me.era) - castleMax(me.era - 1);
    } else if (m.t === "kule") {
      const cost = towerCost(me.tower);
      must(me.tower < 5, "Kule en üst seviyede");
      must(me.gold >= cost, "Altının yetmiyor");
      me.gold -= cost;
      me.tower++;
    } else {
      must(s.t >= me.special, "Özel saldırı dolmadı");
      me.special = s.t + SPECIAL_MS;
      const foe = s.sides[1 - seat];
      foe.units.forEach((u) => hurt(s, seat, u, 75 * scale(me.era)));
      foe.units = foe.units.filter((u) => u.hp > 0);
      s.boom = { seat, t: s.t };
    }
  },
  view(s, seat) {
    const show = (x: Side): KaleSide => ({
      hp: Math.max(0, Math.ceil(x.hp)), max: castleMax(x.era), era: x.era, tower: x.tower,
      units: x.units.map((u) => ({ id: u.id, k: u.k, era: u.era, hp: u.hp / u.max, x: Math.round(u.x) })),
    });
    const me = s.sides[seat];
    return {
      me: {
        ...show(me), gold: Math.floor(me.gold), xp: Math.floor(me.xp), xpNeed: me.era < ERAS.length - 1 ? xpNeed(me.era) : null,
        special: Math.max(0, Math.ceil((me.special - s.t) / 1000)), towerCost: towerCost(me.tower),
      },
      other: show(s.sides[1 - seat]),
      t: s.t,
      overtime: s.t > OVERTIME,
      boom: s.boom && { mine: s.boom.seat === seat, t: s.boom.t },
    };
  },
  result(s) {
    if (!over(s)) return null;
    const [a, b] = s.sides;
    const m = Math.floor(s.t / 60000);
    const text = `${m} dakika ${Math.floor((s.t % 60000) / 1000)} saniye sürdü`;
    return { winners: a.hp <= 0 && b.hp <= 0 ? [] : [a.hp > b.hp ? 0 : 1], text };
  },
  bot(s, seat, rng) {
    const me = s.sides[seat];
    const foe = s.sides[1 - seat];
    if (me.era < ERAS.length - 1 && me.xp >= xpNeed(me.era)) return { t: "cag" };
    if (s.t >= me.special && foe.units.length >= 3) return { t: "ozel" };
    if (s.t < me.cool) return null;
    if (me.tower < 3 && me.gold > towerCost(me.tower) + 60 && rng() < 0.02) return { t: "kule" };
    const lead = foe.units.reduce<Unit | null>((a, b) => (!a || b.x > a.x ? b : a), null);
    const counter = lead && (Object.keys(UNITS) as UnitKind[]).find((k) => UNITS[k].beats === lead.k);
    const k: UnitKind = counter && rng() < 0.7 ? counter : pick(["hizli", "menzilli", "agir", "kusatma"] as const, rng);
    // Biraz biriktirip dalga hâlinde gönderir
    return me.units.length < 10 && me.gold >= unitCost(k, me.era) * (lead ? 1 : 1.8) ? { t: "asker", k } : null;
  },
};
