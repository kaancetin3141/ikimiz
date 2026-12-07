import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { COUNTER_KINDS } from "@/lib/content/location";
import type { CounterData } from "@/lib/app-types";

const KINDS = COUNTER_KINDS.map((c) => c.kind) as [string, ...string[]];

function dayKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// GET: Bugünün sayaçları + tüm zamanların toplamları
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const todayKey = dayKeyOf(new Date());

  const [todayRows, allRows] = await Promise.all([
    db.loveCounter.findMany({
      where: { coupleId: user.coupleId, dayKey: todayKey },
    }),
    db.loveCounter.findMany({
      where: { coupleId: user.coupleId },
      select: { kind: true, count: true },
    }),
  ]);

  const items = KINDS.map((kind) => ({
    kind,
    count: todayRows.find((r) => r.kind === kind)?.count ?? 0,
  }));

  const totals = KINDS.map((kind) => ({
    kind,
    total: allRows.filter((r) => r.kind === kind).reduce((sum, r) => sum + r.count, 0),
  }));

  const payload: CounterData = { dayKey: todayKey, items, totals };
  return NextResponse.json(payload);
}

const incrementSchema = z.object({
  kind: z.enum(KINDS),
});

// POST: Sayacı 1 artır
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = incrementSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz sayaç" }, { status: 400 });
  }

  const todayKey = dayKeyOf(new Date());
  const row = await db.loveCounter.upsert({
    where: {
      coupleId_dayKey_kind: {
        coupleId: user.coupleId,
        dayKey: todayKey,
        kind: parsed.data.kind,
      },
    },
    create: {
      coupleId: user.coupleId,
      dayKey: todayKey,
      kind: parsed.data.kind,
      count: 1,
    },
    update: {
      count: { increment: 1 },
    },
  });

  return NextResponse.json({ kind: row.kind, count: row.count });
}
