import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { MOODS } from "@/lib/content/daily";
import type { MoodData, MoodHistoryItem, MoodTodayItem } from "@/lib/app-types";

// Yerel gün anahtarı: YYYY-MM-DD
function dayKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// GET: Çiftin son 7 yerel günün ruh hali kayıtları
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId || !user.couple) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });
  const coupleId = user.coupleId;

  const now = new Date();
  const keys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    keys.push(dayKeyOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  }
  const todayKey = keys[keys.length - 1];

  const rows = await db.moodEntry.findMany({
    where: { coupleId, dayKey: { in: keys } },
    select: { dayKey: true, userId: true, mood: true, note: true },
  });

  const partnerId = user.couple.members.find((m) => m.id !== user.id)?.id ?? null;

  // Bugünün kayıtları: yalnızca kaydı olanlar listeye girer
  const today: MoodTodayItem[] = rows
    .filter((r) => r.dayKey === todayKey)
    .map((r) => ({ userId: r.userId, mood: r.mood, note: r.note }));

  const moodOf = (dayKey: string, userId: string): string | null =>
    rows.find((r) => r.dayKey === dayKey && r.userId === userId)?.mood ?? null;

  // Geçmiş: 7 gün eskiden yeniye, bugün en sonda
  const history: MoodHistoryItem[] = keys.map((k) => ({
    dayKey: k,
    me: moodOf(k, user.id),
    partner: partnerId ? moodOf(k, partnerId) : null,
  }));

  const payload: MoodData = { today, history };
  return NextResponse.json(payload);
}

const moodSchema = z.object({
  mood: z.enum([...MOODS.map((m) => m.key)] as [string, ...string[]]),
  note: z.string().trim().max(100).optional().nullable(),
});

// POST: Bugünün ruh halini kaydet / güncelle
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId || !user.couple) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = moodSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const todayKey = dayKeyOf(new Date());
  await db.moodEntry.upsert({
    where: {
      coupleId_dayKey_userId: {
        coupleId: user.coupleId,
        dayKey: todayKey,
        userId: user.id,
      },
    },
    create: {
      coupleId: user.coupleId,
      dayKey: todayKey,
      userId: user.id,
      mood: parsed.data.mood,
      note: parsed.data.note ?? null,
    },
    update: {
      mood: parsed.data.mood,
      note: parsed.data.note ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
