// İki telefondan (ya da bota karşı) oynanan oyunların ortak kuralları.
// Kurallar sunucuda çalışır; telefon yalnızca `view` ile kendine gösterileni alır.
import type { z } from "zod";

export type Rng = () => number;
/** 0: oyunu kuran, 1: partneri, 2 ve sonrası: masayı dolduran botlar */
export type Seat = number;

export interface Result {
  /** Kazanan koltuklar; berabereyse boş */
  winners: Seat[];
  text?: string;
}

export interface GameDef<S = unknown, M = unknown, V = unknown> {
  id: string;
  title: string;
  /** Masadaki toplam oyuncu */
  seats: number;
  schema: z.ZodType<M>;
  init(rng: Rng, opts: Record<string, string>, now: number): S;
  /** Şu an hamlesi beklenen koltuklar */
  waiting(s: S): Seat[];
  /** Durumu yerinde değiştirir; kural dışı hamlede Illegal fırlatır */
  move(s: S, seat: Seat, m: M, rng: Rng, now: number): void;
  view(s: S, seat: Seat): V;
  result(s: S): Result | null;
  bot(s: S, seat: Seat, rng: Rng, now: number): M | null;
  /** Gerçek zamanlı oyunlarda geçen süreyi işler */
  tick?(s: S, now: number, rng: Rng): void;
}

export class Illegal extends Error {}

export const shuffled = <T>(arr: readonly T[], rng: Rng): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pick = <T>(arr: readonly T[], rng: Rng): T => arr[Math.floor(rng() * arr.length)];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const sum = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);
export function must(ok: unknown, msg: string): asserts ok {
  if (!ok) throw new Illegal(msg);
}

/** Karşılaştırma için: küçük harf, Türkçe karakter ve noktalama farkı yok sayılır */
export const plain = (s: string): string =>
  s
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (ch) => "cgiosuaiu"["çğıöşüâîû".indexOf(ch)])
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
