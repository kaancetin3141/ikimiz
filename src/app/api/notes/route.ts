import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { notifyPartner } from "@/lib/push";

// GET: Çiftin sevgi notları (en yeni önce)
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const notes = await db.loveNote.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ notes });
}

const createSchema = z.object({
  text: z.string().trim().min(1, "Not boş olamaz").max(500, "Not en fazla 500 karakter"),
});

// POST: Yeni sevgi notu yaz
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

  const note = await db.loveNote.create({
    data: {
      coupleId: user.coupleId,
      fromId: user.id,
      text: parsed.data.text,
    },
  });

  notifyPartner(user, { title: "Yeni sevgi notu 💌", body: `${user.name} sana bir not bıraktı.`, tag: "note", view: "notes" });

  return NextResponse.json({ note }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string().min(1),
});

// PATCH: Notu okundu işaretle (yalnızca alıcı)
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const note = await db.loveNote.findFirst({
    where: { id: parsed.data.id, coupleId: user.coupleId },
  });
  if (!note) {
    return NextResponse.json({ error: "Not bulunamadı" }, { status: 404 });
  }
  if (note.fromId === user.id) {
    return NextResponse.json({ error: "Kendi notunu okundu yapamazsın" }, { status: 400 });
  }

  await db.loveNote.update({
    where: { id: note.id },
    data: { isRead: true },
  });

  return NextResponse.json({ ok: true });
}

// DELETE: Notu sil (yalnızca yazan kişi)
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Not kimliği gerekli" }, { status: 400 });
  }

  const note = await db.loveNote.findFirst({
    where: { id, coupleId: user.coupleId },
  });
  if (!note) {
    return NextResponse.json({ error: "Not bulunamadı" }, { status: 404 });
  }
  if (note.fromId !== user.id) {
    return NextResponse.json({ error: "Sadece notu yazan silebilir" }, { status: 400 });
  }

  await db.loveNote.delete({ where: { id: note.id } });

  return NextResponse.json({ ok: true });
}
