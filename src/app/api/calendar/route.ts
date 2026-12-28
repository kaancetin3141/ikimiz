import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isDayKey } from "@/lib/day";
import { getSessionUser } from "@/lib/session-user";
import type { CalendarEventData } from "@/lib/app-types";

const SELECT = { id: true, title: true, dayKey: true, time: true, note: true, weekly: true, createdById: true } as const;

// GET: Çiftin takvime eklediği planlar
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const events: CalendarEventData[] = await db.calendarEvent.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { dayKey: "desc" },
    select: SELECT,
  });
  return NextResponse.json({ events });
}

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter olmalı").max(80),
  dayKey: z.string().refine(isDayKey, "Geçersiz tarih"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Geçersiz saat").optional().nullable(),
  note: z.string().trim().max(300).optional().nullable(),
  weekly: z.boolean().default(false),
});

// POST: Takvime plan ekle
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Geçersiz istek" }, { status: 400 });
  }

  const { title, dayKey, time, note, weekly } = parsed.data;
  const event: CalendarEventData = await db.calendarEvent.create({
    data: { coupleId: user.coupleId, createdById: user.id, title, dayKey, time: time || null, note: note || null, weekly },
    select: SELECT,
  });
  return NextResponse.json({ event }, { status: 201 });
}

// DELETE: Planı sil (takvim ortak, iki partner de silebilir)
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  const { count } = await db.calendarEvent.deleteMany({ where: { id, coupleId: user.coupleId } });
  if (!count) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
