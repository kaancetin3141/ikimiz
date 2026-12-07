import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const schema = z.object({
  ideaId: z.string().trim().min(1).max(40),
  note: z.string().trim().max(300).optional().nullable(),
});

// POST: "Yaptık" olarak işaretle / geri al (toggle)
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });

  const existing = await db.doneDate.findUnique({
    where: { coupleId_ideaId: { coupleId: user.coupleId, ideaId: parsed.data.ideaId } },
  });

  if (existing) {
    await db.doneDate.delete({ where: { id: existing.id } });
    return NextResponse.json({ done: false });
  }

  await db.doneDate.create({
    data: {
      coupleId: user.coupleId,
      ideaId: parsed.data.ideaId,
      note: parsed.data.note ?? null,
    },
  });
  return NextResponse.json({ done: true });
}
