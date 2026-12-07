// Tarih hesaplamaları: geri sayımlar, kilometre taşları, Türkçe biçimlendirme

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Yıllık tekrarlayan günün bir sonraki gerçekleşme tarihi */
export function nextOccurrence(dateStr: string, repeats: boolean): Date {
  const d = new Date(dateStr);
  const now = new Date();
  if (!repeats) return d;
  const thisYear = new Date(now.getFullYear(), d.getMonth(), d.getDate(), 12);
  const today = startOfDay(now);
  return thisYear >= today
    ? thisYear
    : new Date(now.getFullYear() + 1, d.getMonth(), d.getDate(), 12);
}

/** Bugünden itibaren kaç gün kaldı (negatif = geçmiş) */
export function daysUntil(date: Date): number {
  return Math.round((startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / 86400000);
}

/** Belirli bir tarihten bugüne kaç gün geçti */
export function daysSince(dateStr: string): number {
  return Math.max(
    0,
    Math.round((startOfDay(new Date()).getTime() - startOfDay(new Date(dateStr)).getTime()) / 86400000)
  );
}

export function formatTR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

export function formatTRShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

export interface Milestone {
  label: string;
  date: Date;
  days: number; // kaç gün sonra
}

const DAY_MILESTONES = [
  50, 100, 200, 300, 365, 500, 700, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000,
];

/** İlişki başlangıcından yola çıkarak yaklaşan kilometre taşları */
export function upcomingMilestones(startDateStr: string, count = 4): Milestone[] {
  const start = startOfDay(new Date(startDateStr));
  const today = startOfDay(new Date());
  const list: Milestone[] = [];

  for (const m of DAY_MILESTONES) {
    const date = new Date(start.getTime() + m * 86400000);
    const days = Math.round((date.getTime() - today.getTime()) / 86400000);
    if (days >= 0) {
      list.push({ label: `${m.toLocaleString("tr-TR")}. gün`, date, days });
    }
  }

  // Yıllık yıldönümleri
  for (let y = 1; y <= 60; y++) {
    const date = new Date(start.getFullYear() + y, start.getMonth(), start.getDate(), 12);
    const days = Math.round((startOfDay(date).getTime() - today.getTime()) / 86400000);
    if (days >= 0) {
      list.push({ label: `${y}. yıl`, date, days });
    }
  }

  return list.sort((a, b) => a.days - b.days).slice(0, count);
}

/** "N gün kaldı" metni */
export function countdownLabel(days: number): string {
  if (days === 0) return "Bugün";
  if (days === 1) return "Yarın";
  if (days < 0) return `${Math.abs(days)} gün geçti`;
  return `${days} gün kaldı`;
}
