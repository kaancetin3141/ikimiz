import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

// GET: Çiftin tüm yapılacakları
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const todos = await db.todo.findMany({
    where: { coupleId: user.coupleId },
    orderBy: [{ isDone: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ todos });
}

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter olmalı").max(120),
  note: z.string().trim().max(400).optional().nullable(),
  list: z.enum(["yapilacak", "hayal"]).default("yapilacak"),
  assignedToId: z.string().optional().nullable(),
});

// POST: Yeni yapılacak ekle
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

  // Atanan kişi çiftin üyesi olmalı
  const assignedToId = parsed.data.assignedToId ?? null;
  if (assignedToId) {
    const member = await db.user.findFirst({
      where: { id: assignedToId, coupleId: user.coupleId },
    });
    if (!member) {
      return NextResponse.json({ error: "Atanan kişi eşleşmende değil" }, { status: 400 });
    }
  }

  const todo = await db.todo.create({
    data: {
      coupleId: user.coupleId,
      title: parsed.data.title,
      note: parsed.data.note ?? null,
      list: parsed.data.list,
      assignedToId,
    },
  });

  return NextResponse.json({ todo }, { status: 201 });
}
