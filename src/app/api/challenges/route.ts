import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

// GET: Çiftin görev tamamlama kayıtları
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const done = await db.challengeDone.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { doneAt: "desc" },
  });

  return NextResponse.json({ done });
}

const challengeSchema = z.object({
  challengeKey: z.string().min(1),
  done: z.boolean(),
});

// POST: Görev işaretle (done=true) veya geri al (done=false)
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = challengeSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const { challengeKey, done } = parsed.data;

  if (done) {
    await db.challengeDone.upsert({
      where: {
        coupleId_challengeKey_doneById: {
          coupleId: user.coupleId,
          challengeKey,
          doneById: user.id,
        },
      },
      create: {
        coupleId: user.coupleId,
        challengeKey,
        doneById: user.id,
      },
      update: {},
    });
  } else {
    await db.challengeDone.deleteMany({
      where: {
        coupleId: user.coupleId,
        challengeKey,
        doneById: user.id,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
