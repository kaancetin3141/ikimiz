import { type GameDef, Illegal, type Rng, type Seat } from "./types";

export interface Table<S = unknown> {
  s: S;
  bots: Seat[];
}

const MAX_BOT_STEPS = 400;

function runBots<S, M>(def: GameDef<S, M>, t: Table<S>, rng: Rng, now: number): void {
  for (let n = 0; n < MAX_BOT_STEPS && !def.result(t.s); n++) {
    const seat = def.waiting(t.s).find((x) => t.bots.includes(x));
    if (seat === undefined) return;
    const m = def.bot(t.s, seat, rng, now);
    if (m === null) return;
    def.move(t.s, seat, m, rng, now);
  }
}

export function openTable<S, M>(def: GameDef<S, M>, opts: Record<string, string>, bots: Seat[], rng: Rng, now: number): Table<S> {
  const t: Table<S> = { s: def.init(rng, opts, now), bots };
  runBots(def, t, rng, now);
  return t;
}

/** Hamleyi kopya üzerinde dener; kural dışıysa eski masa bozulmaz. */
export function playMove<S, M>(def: GameDef<S, M>, table: Table<S>, seat: Seat, raw: unknown, rng: Rng, now: number): Table<S> {
  const parsed = def.schema.safeParse(raw);
  if (!parsed.success) throw new Illegal("Geçersiz hamle");
  const t = structuredClone(table);
  def.tick?.(t.s, now, rng);
  if (def.result(t.s)) throw new Illegal("Oyun bitti");
  if (!def.waiting(t.s).includes(seat)) throw new Illegal("Sıra sende değil");
  def.move(t.s, seat, parsed.data, rng, now);
  runBots(def, t, rng, now);
  return t;
}

/** Gerçek zamanlı oyunlarda süreyi ilerletir. */
export function tickTable<S, M>(def: GameDef<S, M>, table: Table<S>, rng: Rng, now: number): Table<S> {
  if (!def.tick || def.result(table.s)) return table;
  const t = structuredClone(table);
  def.tick(t.s, now, rng);
  runBots(def, t, rng, now);
  return t;
}
