import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { notifyPartner } from "@/lib/push";

const patchSchema = z.object({
  // Canlı konumu bu cihazda başlat; null = duraklat
  liveDevice: z.string().min(8).max(64).nullable().optional(),
  shareLastSeen: z.boolean().optional(),
});

// PATCH: Kendi paylaşım ayarlarım. Kimse partnerinin ayarını değiştiremez.
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  const { liveDevice, shareLastSeen } = parsed.data;

  const before = await db.presence.findUnique({ where: { userId: user.id } });
  const data = {
    ...(liveDevice !== undefined ? { liveDevice, speedKmh: null } : {}),
    ...(shareLastSeen !== undefined
      ? { shareLastSeen, lastSeenAt: shareLastSeen ? new Date() : null }
      : {}),
  };
  await db.presence.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });

  if (liveDevice && !before?.liveDevice) {
    notifyPartner(user, {
      title: "Canlı konum 📍",
      body: `${user.name} canlı konumunu seninle paylaşıyor.`,
      tag: "live",
      view: "location",
    });
  }
  return NextResponse.json({ ok: true });
}

// POST: Uygulama açık. Yalnızca "son görülme"yi açan kişi için kaydedilir.
export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  await db.presence.updateMany({
    where: { userId: user.id, shareLastSeen: true },
    data: { lastSeenAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
