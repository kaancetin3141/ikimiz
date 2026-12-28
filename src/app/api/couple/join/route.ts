import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { checkRateLimit } from "@/lib/rate-limit";

const joinSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/, "Kod 6 haneli olmalı"),
});

// POST: Davet koduyla eşleşmeye katıl
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (user.coupleId) {
    return NextResponse.json({ error: "Zaten bir eşleşmen var" }, { status: 400 });
  }

  if (!checkRateLimit(`join:${user.id}`, 10, 10 * 60_000).allowed) {
    return NextResponse.json({ error: "Çok fazla deneme. 10 dakika sonra tekrar dene." }, { status: 429 });
  }

  const parsed = joinSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz kod" },
      { status: 400 }
    );
  }

  const couple = await db.couple.findUnique({
    where: { inviteCode: parsed.data.code },
    include: { users: { select: { id: true, name: true } } },
  });

  if (!couple) {
    return NextResponse.json({ error: "Bu koda ait eşleşme bulunamadı" }, { status: 404 });
  }
  if (couple.users.some((m) => m.id === user.id)) {
    return NextResponse.json({ error: "Bu eşleşmenin zaten üyesisin" }, { status: 400 });
  }
  if (couple.users.length >= 2) {
    return NextResponse.json({ error: "Bu eşleşme zaten tamam, yeni kod isteyin" }, { status: 400 });
  }

  // Koşul yazmayla aynı anda denetlenir: iki kişi aynı kodu aynı anda girerse yalnız biri katılır.
  const joined = await db.$executeRaw`
    UPDATE "User" SET "coupleId" = ${couple.id}
    WHERE "id" = ${user.id} AND "coupleId" IS NULL
      AND (SELECT COUNT(*) FROM "User" WHERE "coupleId" = ${couple.id}) < 2`;
  if (joined === 0) {
    return NextResponse.json({ error: "Bu eşleşme zaten tamam, yeni kod isteyin" }, { status: 400 });
  }

  return NextResponse.json({
    couple: {
      id: couple.id,
      inviteCode: couple.inviteCode,
      startDate: couple.startDate,
      members: couple.users,
      partner: couple.users.find((m) => m.id !== user.id) ?? null,
    },
  });
}
