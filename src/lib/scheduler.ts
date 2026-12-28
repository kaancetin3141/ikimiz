import { db } from "@/lib/db";
import { dayKeyOf, shiftDay } from "@/lib/day";
import { dueReminders } from "@/lib/day-reminders";
import { sendPush } from "@/lib/push";

const INTERVAL_MS = 5 * 60_000;
// Türkiye saatiyle bu aralık dışında hatırlatma gönderilmez
const START_HOUR = 10;
const END_HOUR = 21;

const trHour = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", hourCycle: "h23" });

/** Yaklaşan özel günleri, bildirimi açık olan partnerlere birer kez hatırlatır. */
export async function scanDayReminders(now = new Date()): Promise<number> {
  const hour = Number(trHour.format(now));
  if (hour < START_HOUR || hour >= END_HOUR) return 0;

  const today = dayKeyOf(now);
  const days = await db.importantDay.findMany({
    where: { couple: { users: { some: { pushEndpoints: { some: {} } } } } },
    include: { couple: { include: { users: { where: { pushEndpoints: { some: {} } }, select: { id: true } } } } },
  });
  const users = new Map(days.map((d) => [d.id, d.couple.users]));

  let sent = 0;
  for (const { day, target, body } of dueReminders(days, today)) {
    for (const { id: userId } of users.get(day.id) ?? []) {
      const key = `${day.id}:${target}:${today}:${userId}`;
      if (await db.sentReminder.findUnique({ where: { key } })) continue;
      const reached = await sendPush(userId, { title: "Özel gününüz yaklaşıyor 💝", body, tag: `day-${day.id}`, view: "days" });
      if (reached === 0) continue; // ulaşmadıysa sonraki turda yeniden denenir
      await db.sentReminder.create({ data: { key } });
      sent += 1;
    }
  }
  await db.sentReminder.deleteMany({ where: { sentAt: { lt: new Date(`${shiftDay(today, -30)}T00:00:00Z`) } } });
  return sent;
}

declare global {
  var __ikimizScheduler: ReturnType<typeof setInterval> | undefined;
}

/** Sunucu açılışında bir kez başlar; turlar üst üste binmez. */
export function startScheduler(): void {
  if (globalThis.__ikimizScheduler) return;
  let running = false;
  const scan = async () => {
    if (running) return;
    running = true;
    try {
      await scanDayReminders();
    } catch (err) {
      console.error("[scheduler] özel gün taraması başarısız:", err);
    } finally {
      running = false;
    }
  };
  globalThis.__ikimizScheduler = setInterval(scan, INTERVAL_MS);
  void scan();
}
