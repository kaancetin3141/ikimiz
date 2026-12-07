import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

// GET: Çiftin favori ve tamamlanan date id'leri
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const [favorites, dones] = await Promise.all([
    db.favoriteDate.findMany({
      where: { coupleId: user.coupleId },
      orderBy: { createdAt: "desc" },
      select: { ideaId: true, createdAt: true },
    }),
    db.doneDate.findMany({
      where: { coupleId: user.coupleId },
      orderBy: { doneAt: "desc" },
      select: { ideaId: true, doneAt: true, note: true },
    }),
  ]);

  return NextResponse.json({
    favorites: favorites.map((f) => f.ideaId),
    done: dones.map((d) => ({ ideaId: d.ideaId, doneAt: d.doneAt, note: d.note })),
  });
}
