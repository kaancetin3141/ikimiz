import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import type { MeetingData } from "@/lib/app-types";

// GET: Etkin buluşma planı
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  // En yakın gelecekteki plan; yoksa en son plan
  const meeting = await db.meeting.findFirst({
    where: { coupleId: user.coupleId },
    orderBy: { meetingAt: "desc" },
  });

  const payload: { meeting: MeetingData | null } = meeting
    ? {
        meeting: {
          id: meeting.id,
          title: meeting.title,
          meetingAt: meeting.meetingAt.toISOString(),
          note: meeting.note,
        },
      }
    : { meeting: null };
  return NextResponse.json(payload);
}

const upsertSchema = z.object({
  title: z.string().trim().min(1, "Başlık boş olamaz").max(80),
  meetingAt: z.string().datetime({ offset: true }).or(z.string().min(10)),
  note: z.string().trim().max(200).optional().nullable(),
});

// PUT: Buluşma planını kaydet (çift başına tek plan)
export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = upsertSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const meetingAt = new Date(parsed.data.meetingAt);
  if (isNaN(meetingAt.getTime())) {
    return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
  }

  const existing = await db.meeting.findFirst({
    where: { coupleId: user.coupleId },
  });

  const meeting = existing
    ? await db.meeting.update({
        where: { id: existing.id },
        data: {
          title: parsed.data.title,
          meetingAt,
          note: parsed.data.note ?? null,
        },
      })
    : await db.meeting.create({
        data: {
          coupleId: user.coupleId,
          title: parsed.data.title,
          meetingAt,
          note: parsed.data.note ?? null,
        },
      });

  return NextResponse.json({
    meeting: {
      id: meeting.id,
      title: meeting.title,
      meetingAt: meeting.meetingAt.toISOString(),
      note: meeting.note,
    },
  });
}

// DELETE: Buluşma planını kaldır
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  await db.meeting.deleteMany({ where: { coupleId: user.coupleId } });
  return NextResponse.json({ ok: true });
}
