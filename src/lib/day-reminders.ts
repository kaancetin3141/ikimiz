import { dayKeyOf, shiftDay } from "@/lib/day";

/** Kaç gün kala hatırlatılır */
const LEAD_DAYS = [7, 1, 0] as const;

export interface ReminderDay {
  id: string;
  title: string;
  date: Date;
  repeats: boolean;
  createdAt: Date;
}

export interface DueReminder {
  day: ReminderDay;
  target: string; // YYYY-MM-DD
  body: string;
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

function fallsOn(day: ReminderDay, target: string): boolean {
  const key = dayKeyOf(day.date);
  if (!day.repeats) return key === target;
  // 29 Şubat, artık olmayan yılda uygulamadaki gibi 1 Mart'ta kutlanır
  const monthDay = key.endsWith("02-29") && !isLeap(Number(target.slice(0, 4))) ? "03-01" : key.slice(5);
  return target.slice(5) === monthDay;
}

/** Bugün hatırlatılacak özel günler. Geçmiş günler hiçbir zaman listeye girmez. */
export function dueReminders(days: ReminderDay[], today: string): DueReminder[] {
  return days.flatMap((day) => {
    // Bugün eklenen gün zaten akıllarında; ilk hatırlatma yarından itibaren
    if (dayKeyOf(day.createdAt) === today) return [];
    const lead = LEAD_DAYS.find((n) => fallsOn(day, shiftDay(today, n)));
    if (lead === undefined) return [];
    const when = lead === 0 ? "Bugün" : lead === 1 ? "Yarın" : `${lead} gün kaldı`;
    return [{ day, target: shiftDay(today, lead), body: `${when}: ${day.title}` }];
  });
}
