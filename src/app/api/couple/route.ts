import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser, generateInviteCode } from "@/lib/session-user";

// GET: Mevcut kullanıcı + çift durumu (uygulama önyükleme verisi)
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });

  if (!user.couple) {
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email }, couple: null });
  }

  const couple = await db.couple.findUniqueOrThrow({
    where: { id: user.couple.id },
    include: { users: { select: { id: true, name: true } } },
  });

  const [totalTodos, doneTodos, favoriteCount, doneDateCount, quizCount] = await Promise.all([
    db.todo.count({ where: { coupleId: couple.id } }),
    db.todo.count({ where: { coupleId: couple.id, isDone: true } }),
    db.favoriteDate.count({ where: { coupleId: couple.id } }),
    db.doneDate.count({ where: { coupleId: couple.id } }),
    db.quiz.count({ where: { coupleId: couple.id } }),
  ]);

  const partner = couple.users.find((m) => m.id !== user.id) ?? null;

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    couple: {
      id: couple.id,
      inviteCode: couple.inviteCode,
      startDate: couple.startDate,
      members: couple.users,
      partner,
      stats: { totalTodos, doneTodos, favoriteCount, doneDateCount, quizCount },
    },
  });
}

const createSchema = z.object({
  startDate: z.string().optional().nullable(),
});

// POST: Yeni çift oluştur (davet kodu üret)
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (user.coupleId) {
    return NextResponse.json({ error: "Zaten bir eşleşmen var" }, { status: 400 });
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const startDate = parsed.data.startDate ? new Date(parsed.data.startDate) : null;
  if (startDate && isNaN(startDate.getTime())) {
    return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
  }

  // Benzersiz davet kodu üret
  let inviteCode = generateInviteCode();
  for (let i = 0; i < 5; i++) {
    const exists = await db.couple.findUnique({ where: { inviteCode } });
    if (!exists) break;
    inviteCode = generateInviteCode();
  }

  const couple = await db.couple.create({
    data: {
      inviteCode,
      startDate,
      users: { connect: { id: user.id } },
      days: startDate
        ? {
            create: {
              title: "Yıldönümümüz",
              date: startDate,
              icon: "kalp",
              repeats: true,
              note: "Birlikte başladığımız o özel gün",
            },
          }
        : undefined,
    },
    include: { users: { select: { id: true, name: true } } },
  });

  return NextResponse.json({
    couple: {
      id: couple.id,
      inviteCode: couple.inviteCode,
      startDate: couple.startDate,
      members: couple.users,
      partner: null,
    },
  }, { status: 201 });
}

const patchSchema = z.object({
  startDate: z.string().optional().nullable(),
});

// PATCH: Çift bilgilerini güncelle
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) {
    return NextResponse.json({ error: "Önce eşleşme oluştur" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success || parsed.data.startDate === undefined) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const startDate = parsed.data.startDate ? new Date(parsed.data.startDate) : null;
  if (startDate && isNaN(startDate.getTime())) {
    return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
  }

  const couple = await db.couple.update({
    where: { id: user.coupleId },
    data: { startDate },
    include: { users: { select: { id: true, name: true } } },
  });

  // Yıldönümü gününü senkronla
  const anniversary = await db.importantDay.findFirst({
    where: { coupleId: couple.id, title: "Yıldönümümüz" },
  });
  if (!startDate) {
    if (anniversary) await db.importantDay.delete({ where: { id: anniversary.id } });
  } else {
    if (anniversary) {
      await db.importantDay.update({
        where: { id: anniversary.id },
        data: { date: startDate },
      });
    } else {
      await db.importantDay.create({
        data: {
          coupleId: couple.id,
          title: "Yıldönümümüz",
          date: startDate,
          icon: "kalp",
          repeats: true,
          note: "Birlikte başladığımız o özel gün",
        },
      });
    }
  }

  return NextResponse.json({
    couple: {
      id: couple.id,
      inviteCode: couple.inviteCode,
      startDate: couple.startDate,
      members: couple.users,
    },
  });
}

// DELETE: Eşleşmeden ayrıl. Ortak kayıtlar kalan partnerde durur, son kişi ayrılınca silinir.
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  const coupleId = user.coupleId;
  if (!coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { coupleId: null } });
    await tx.locationShare.deleteMany({ where: { coupleId, userId: user.id } });
    if ((await tx.user.count({ where: { coupleId } })) === 0) {
      await tx.couple.delete({ where: { id: coupleId } });
    } else {
      // Ayrılan kişi eski kodla geri giremesin
      await tx.couple.update({ where: { id: coupleId }, data: { inviteCode: generateInviteCode() } });
    }
  });
  return NextResponse.json({ ok: true });
}
