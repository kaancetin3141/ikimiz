import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { STATUSES } from "@/lib/content/location";
import type { LocationData, LocationShareData } from "@/lib/app-types";

const STATUS_KEYS = STATUSES.map((s) => s.key) as [string, ...string[]];

const shareSchema = z.object({
  lat: z.number().min(-90).max(90).optional().nullable(),
  lng: z.number().min(-180).max(180).optional().nullable(),
  accuracy: z.number().min(0).max(100_000).optional().nullable(),
  battery: z.number().int().min(0).max(100).optional().nullable(),
  status: z.enum(STATUS_KEYS).optional().nullable(),
  note: z.string().trim().max(100).optional().nullable(),
});

// GET: İkinizin paylaşımları
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId || !user.couple) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const rows = await db.locationShare.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { updatedAt: "desc" },
  });

  const partnerId = user.couple.members.find((m) => m.id !== user.id)?.id ?? null;
  const nameOf = (id: string) => user.couple!.members.find((m) => m.id === id)?.name ?? "?";

  const toData = (row: (typeof rows)[number] | undefined): LocationShareData | null =>
    row
      ? {
          userId: row.userId,
          name: nameOf(row.userId),
          lat: row.lat,
          lng: row.lng,
          accuracy: row.accuracy,
          battery: row.battery,
          status: row.status,
          note: row.note,
          updatedAt: row.updatedAt.toISOString(),
        }
      : null;

  const payload: LocationData = {
    mine: toData(rows.find((r) => r.userId === user.id)),
    partner: partnerId ? toData(rows.find((r) => r.userId === partnerId)) : null,
  };
  return NextResponse.json(payload);
}

// PUT: Konumumu ve/veya durumumu güncelle
export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = shareSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }
  const { lat, lng, accuracy, battery, status, note } = parsed.data;

  // En az bir şey paylaşılıyor olmalı
  if (lat === undefined && status === undefined) {
    return NextResponse.json({ error: "Paylaşılacak bir şey yok" }, { status: 400 });
  }

  const existing = await db.locationShare.findUnique({
    where: { coupleId_userId: { coupleId: user.coupleId, userId: user.id } },
  });

  // Konum gönderildiyse her iki koordinat da dolu olmalı (ya da ikisi de yok)
  const hasCoords = lat !== undefined && lat !== null && lng !== undefined && lng !== null;
  if (lat !== undefined && !hasCoords && lat === null) {
    return NextResponse.json({ error: "Geçersiz koordinat" }, { status: 400 });
  }

  const data = {
    ...(hasCoords ? { lat, lng, accuracy: accuracy ?? null } : {}),
    ...(battery !== undefined ? { battery: battery ?? null } : {}),
    ...(status !== undefined ? { status: status ?? null } : {}),
    ...(note !== undefined ? { note: note ?? null } : {}),
  };

  await db.locationShare.upsert({
    where: { coupleId_userId: { coupleId: user.coupleId, userId: user.id } },
    create: {
      coupleId: user.coupleId,
      userId: user.id,
      lat: hasCoords ? lat! : null,
      lng: hasCoords ? lng! : null,
      accuracy: hasCoords ? (accuracy ?? null) : null,
      battery: battery ?? null,
      status: status ?? null,
      note: note ?? null,
    },
    update: data,
  });

  return NextResponse.json({ ok: true });
}

// DELETE: Paylaşımımı tamamen durdur
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  await db.locationShare.deleteMany({
    where: { coupleId: user.coupleId, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}
