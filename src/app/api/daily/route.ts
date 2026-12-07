import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser, type SessionUser } from "@/lib/session-user";
import { DAILY_QUESTIONS } from "@/lib/content/daily";
import type { DailyData, DailyHistoryItem } from "@/lib/app-types";

// Yerel gün anahtarı: YYYY-MM-DD
function dayKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Yılın kaçıncı günü (deterministik): soru seçimi iki partner için de birebir aynı olur.
function dayOfYear(d: Date): number {
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
}

// Gün anahtarından soru seç. Gün ortası (12:00) sabitlenir ki gün içinde
// hangi saatte çağrılırsa çağrılsın aynı yıla-günü değerini versin;
// bugün için now ile hesaplanan değerle birebir aynıdır.
function questionForDayKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return DAILY_QUESTIONS[dayOfYear(new Date(y, m - 1, d, 12)) % DAILY_QUESTIONS.length];
}

type AnswerRow = { dayKey: string; userId: string; answer: string };

function buildPayload(user: SessionUser, keys: string[], rows: AnswerRow[]): DailyData {
  const todayKey = keys[keys.length - 1];
  const myId = user.id;
  const partnerId = user.couple?.members.find((m) => m.id !== user.id)?.id ?? null;

  const answers = new Map<string, string>();
  for (const r of rows) answers.set(`${r.dayKey}|${r.userId}`, r.answer);

  const mine = (k: string) => answers.get(`${k}|${myId}`) ?? null;
  const hasMine = (k: string) => mine(k) !== null;
  const hasPartner = (k: string) => partnerId !== null && answers.has(`${k}|${partnerId}`);
  const partnerOf = (k: string) => (partnerId ? (answers.get(`${k}|${partnerId}`) ?? null) : null);

  // Bugün: partner cevabı yalnızca ikiniz de yazdıysa açılır
  const myAnswer = mine(todayKey);
  const bothDone = hasMine(todayKey) && hasPartner(todayKey);
  const partnerAnswer = bothDone ? partnerOf(todayKey) : null;

  // Seri: bugün cevapladıysa bugünden, cevaplamadıysa dünden geriye doğru ardışık günler
  const streakOf = (has: (k: string) => boolean): number => {
    let start = keys.length - 1;
    if (!has(keys[start])) {
      start -= 1;
      if (start < 0 || !has(keys[start])) return 0;
    }
    let n = 0;
    for (let i = start; i >= 0 && has(keys[i]); i--) n += 1;
    return n;
  };
  const myStreak = streakOf(hasMine);
  const partnerStreak = streakOf(hasPartner);

  // İkimizin en iyisi: ikinizin de cevapladığı en uzun ardışık gün dizisi
  let bestStreak = 0;
  let run = 0;
  for (const k of keys) {
    if (hasMine(k) && hasPartner(k)) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
  }

  // Geçmiş: son 7 gün, eskiden yeniye, bugün en sonda.
  // Geçmiş günlerde partner cevabı yalnızca o gün ikisi de yazdıysa dolar.
  const history: DailyHistoryItem[] = keys.slice(1).map((k) => {
    const revealed = hasMine(k) && hasPartner(k);
    return {
      dayKey: k,
      question: questionForDayKey(k),
      myAnswer: mine(k),
      partnerAnswer: revealed ? partnerOf(k) : null,
    };
  });

  return {
    dayKey: todayKey,
    question: questionForDayKey(todayKey),
    myAnswer,
    partnerAnswer,
    bothDone,
    myStreak,
    partnerStreak,
    bestStreak,
    history,
  };
}

// Ortak yükleyici: son 8 yerel günün cevaplarını çekip payload'ı kurar (GET ve POST aynı şekli döner)
async function loadPayload(user: SessionUser, coupleId: string): Promise<DailyData> {
  const now = new Date();
  const keys: string[] = [];
  for (let i = 7; i >= 0; i--) {
    keys.push(dayKeyOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  }
  const rows = await db.dailyAnswer.findMany({
    where: { coupleId, dayKey: { in: keys } },
    select: { dayKey: true, userId: true, answer: true },
  });
  return buildPayload(user, keys, rows);
}

// GET: Günün sorusu, seriler ve son 7 günün geçmişi
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId || !user.couple) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const payload = await loadPayload(user, user.coupleId);
  return NextResponse.json(payload);
}

const answerSchema = z.object({
  answer: z.string().trim().min(1, "Cevap boş olamaz").max(300),
});

// POST: Bugünün sorusunu cevapla / güncelle, ardından GET ile aynı payload'ı döner
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId || !user.couple) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = answerSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const todayKey = dayKeyOf(new Date());
  await db.dailyAnswer.upsert({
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
      answer: parsed.data.answer,
    },
    update: { answer: parsed.data.answer },
  });

  const payload = await loadPayload(user, user.coupleId);
  return NextResponse.json(payload);
}
