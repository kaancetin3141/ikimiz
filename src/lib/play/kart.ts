import { range, type Rng, shuffled } from "./types";

// Kart numarası: takım * 13 + sıra. Takım: 0 maça, 1 kupa, 2 karo, 3 sinek. Sıra: 0 as, 1 ikili ... 12 papaz.
export const suitOf = (c: number) => Math.floor(c / 13);
export const rankOf = (c: number) => c % 13;
/** As en büyük sayıldığında güç */
export const power = (c: number) => (rankOf(c) === 0 ? 13 : rankOf(c));
export const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;
export const SUITS = ["Maça", "Kupa", "Karo", "Sinek"] as const;
export const deck = (rng: Rng) => shuffled(range(52), rng);
const SUIT_ORDER = [1, 0, 2, 3];
/** El dizilişi: renkler dönüşümlü, büyükten küçüğe */
export const sortHand = (h: number[]) =>
  [...h].sort((a, b) => SUIT_ORDER.indexOf(suitOf(a)) - SUIT_ORDER.indexOf(suitOf(b)) || power(b) - power(a));

export interface TrickCard {
  seat: number;
  c: number;
}

/** Eli kim aldı? Koz yoksa trump = null. */
export function trickWinner(trick: TrickCard[], trump: number | null): number {
  let best = trick[0];
  for (const t of trick.slice(1)) {
    const same = suitOf(t.c) === suitOf(best.c);
    if (same ? power(t.c) > power(best.c) : trump !== null && suitOf(t.c) === trump) best = t;
  }
  return best.seat;
}

/** Renge uyma, büyütme ve koz çakma zorunluluğuna göre oynanabilir kartlar */
export function playable(hand: number[], trick: TrickCard[], trump: number | null, mustBeat: boolean): number[] {
  if (!trick.length) return hand;
  const lead = suitOf(trick[0].c);
  const follow = hand.filter((c) => suitOf(c) === lead);
  if (follow.length) {
    if (!mustBeat) return follow;
    const trumped = trump !== null && lead !== trump && trick.some((t) => suitOf(t.c) === trump);
    const top = Math.max(...trick.filter((t) => suitOf(t.c) === lead).map((t) => power(t.c)));
    const higher = follow.filter((c) => power(c) > top);
    return !trumped && higher.length ? higher : follow;
  }
  if (trump === null) return hand;
  const trumps = hand.filter((c) => suitOf(c) === trump);
  if (!trumps.length) return hand;
  if (!mustBeat) return trumps;
  const top = Math.max(-1, ...trick.filter((t) => suitOf(t.c) === trump).map((t) => power(t.c)));
  const higher = trumps.filter((c) => power(c) > top);
  return higher.length ? higher : trumps;
}
