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
  speedKmh: z.number().min(0).max(1500).optional().nullable(),
  // Canlı paylaşımı yürüten cihaz; elle paylaşımda gönderilmez
  liveDevice: z.string().min(8).max(64).optional(),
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
  const presence = await db.presence.findMany({
    where: { userId: { in: user.couple.members.map((m) => m.id) } },
  });
  const myPresence = presence.find((p) => p.userId === user.id);
  const partnerPresence = presence.find((p) => p.userId === partnerId);
  const nameOf = (id: string) => user.couple!.members.find((m) => m.id === id)?.name ?? "?";

  const toData = (
    row: (typeof rows)[number] | undefined,
    pres: (typeof presence)[number] | undefined
  ): LocationShareData | null =>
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
          fixAt: row.lat != null ? (pres?.fixAt ?? row.updatedAt).toISOString() : null,
          live: Boolean(pres?.liveDevice),
          speedKmh: pres?.liveDevice ? pres.speedKmh : null,
        }
      : null;

  const payload: LocationData = {
    mine: toData(rows.find((r) => r.userId === user.id), myPresence),
    partner: partnerId ? toData(rows.find((r) => r.userId === partnerId), partnerPresence) : null,
    settings: {
      liveDevice: myPresence?.liveDevice ?? null,
      shareLastSeen: myPresence?.shareLastSeen ?? false,
    },
    partnerLastSeenAt: partnerPresence?.shareLastSeen
      ? (partnerPresence.lastSeenAt?.toISOString() ?? null)
      : null,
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
  const { lat, lng, accuracy, battery, status, note, speedKmh, liveDevice } = parsed.data;

  // En az bir şey paylaşılıyor olmalı
  if (lat === undefined && status === undefined) {
    return NextResponse.json({ error: "Paylaşılacak bir şey yok" }, { status: 400 });
  }

  // Konum gönderildiyse her iki koordinat da dolu olmalı (ya da ikisi de yok)
  const hasCoords = lat !== undefined && lat !== null && lng !== undefined && lng !== null;
  if (lat !== undefined && !hasCoords && lat === null) {
    return NextResponse.json({ error: "Geçersiz koordinat" }, { status: 400 });
  }

  // Canlı paylaşım bu arada durdurulduysa (başka cihazdan da olabilir) yoldaki konum yazılmaz
  if (liveDevice) {
    const { count } = await db.presence.updateMany({
      where: { userId: user.id, liveDevice },
      data: { fixAt: new Date(), speedKmh: speedKmh == null ? null : Math.round(speedKmh) },
    });
    if (count === 0) return NextResponse.json({ error: "Canlı paylaşım kapalı" }, { status: 409 });
  } else if (hasCoords) {
    const fix = { fixAt: new Date(), speedKmh: null };
    await db.presence.upsert({ where: { userId: user.id }, create: { userId: user.id, ...fix }, update: fix });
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

// DELETE: Konum paylaşımımı tamamen durdur ve konumumu sil
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  await db.presence.updateMany({
    where: { userId: user.id },
    data: { liveDevice: null, fixAt: null, speedKmh: null },
  });
  await db.locationShare.deleteMany({
    where: { coupleId: user.coupleId, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}
