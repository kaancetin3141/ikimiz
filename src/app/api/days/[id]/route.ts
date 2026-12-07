import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const DAY_ICONS = ["kalp", "pasta", "yuzuk", "yildiz", "hediye", "ucak", "muzik", "gunes"] as const;

const patchSchema = z.object({
  title: z.string().trim().min(2).max(80).optional(),
  date: z.string().optional(),
  icon: z.enum(DAY_ICONS).optional(),
  note: z.string().trim().max(300).nullable().optional(),
  repeats: z.boolean().optional(),
});

// PATCH: Önemli günü güncelle
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const { id } = await ctx.params;
  const day = await db.importantDay.findFirst({ where: { id, coupleId: user.coupleId } });
  if (!day) return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  let date: Date | undefined;
  if (parsed.data.date) {
    date = new Date(parsed.data.date);
    if (isNaN(date.getTime())) {
      return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
    }
  }

  const updated = await db.importantDay.update({
    where: { id: day.id },
    data: { ...parsed.data, date },
  });

  return NextResponse.json({ day: updated });
}

// DELETE: Önemli günü sil
export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const { id } = await ctx.params;
  const day = await db.importantDay.findFirst({ where: { id, coupleId: user.coupleId } });
  if (!day) return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });

  await db.importantDay.delete({ where: { id: day.id } });
  return NextResponse.json({ ok: true });
}
