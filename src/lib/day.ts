// Gün anahtarları (YYYY-MM-DD). Sunucunun saat dilimi ne olursa olsun gün Türkiye saatiyle değişir.
const TR_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });

export const dayKeyOf = (d: Date): string => TR_DAY.format(d);

/** Takvimde gerçekten var olan bir YYYY-MM-DD mi (2026-02-30 değildir) */
export function isDayKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d = new Date(`${key}T12:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === key;
}

/** Gün anahtarını n gün kaydırır. */
export function shiftDay(key: string, n: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Son n günün anahtarları, eskiden yeniye; bugün en sonda. */
export const lastDays = (n: number, now = new Date()): string[] =>
  Array.from({ length: n }, (_, i) => shiftDay(dayKeyOf(now), i - n + 1));

/** Güncel seri: bugün henüz cevaplanmadıysa dünden geriye sayılır. */
export function currentStreak(days: Set<string>, today: string): number {
  let key = days.has(today) ? today : shiftDay(today, -1);
  let n = 0;
  for (; days.has(key); key = shiftDay(key, -1)) n++;
  return n;
}

/** Tüm geçmişteki en uzun kesintisiz seri. */
export function longestStreak(days: Set<string>): number {
  let best = 0;
  for (const start of days) {
    if (days.has(shiftDay(start, -1))) continue;
    let n = 0;
    for (let key = start; days.has(key); key = shiftDay(key, 1)) n++;
    best = Math.max(best, n);
  }
  return best;
}
