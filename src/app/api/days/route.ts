import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const DAY_ICONS = ["kalp", "pasta", "yuzuk", "yildiz", "hediye", "ucak", "muzik", "gunes"] as const;

// GET: Çiftin önemli günleri
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const days = await db.importantDay.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { date: "asc" },
  });

  return NextResponse.json({ days });
}

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter olmalı").max(80),
  date: z.string().min(4, "Tarih gerekli"),
  icon: z.enum(DAY_ICONS).default("kalp"),
  note: z.string().trim().max(300).optional().nullable(),
  repeats: z.boolean().default(true),
});

// POST: Yeni önemli gün ekle
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const date = new Date(parsed.data.date);
  if (isNaN(date.getTime())) {
    return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
  }

  const day = await db.importantDay.create({
    data: {
      coupleId: user.coupleId,
      title: parsed.data.title,
      date,
      icon: parsed.data.icon,
      note: parsed.data.note ?? null,
      repeats: parsed.data.repeats,
    },
  });

  return NextResponse.json({ day }, { status: 201 });
}
