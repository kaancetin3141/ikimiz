import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import type { WishItemData } from "@/lib/app-types";

type WishRow = {
  id: string;
  ownerId: string;
  title: string;
  note: string | null;
  boughtById: string | null;
  createdAt: Date;
};

// Gizlilik kuralı: "aldım" işareti yalnızca işaretleyen kişiye görünür.
// Partner işaretlediyse görüntüleyene isBought=false, boughtByMe=false döner;
// gizli alışveriş sırrı korunur.
function mapWish(row: WishRow, viewerId: string): WishItemData {
  const markedByViewer = row.boughtById === viewerId;
  return {
    id: row.id,
    ownerId: row.ownerId,
    title: row.title,
    note: row.note,
    isBought: markedByViewer,
    boughtByMe: markedByViewer,
    createdAt: row.createdAt.toISOString(),
  };
}

// GET: Çiftin tüm dilekçeleri (gizli alışveriş mantığıyla)
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const rows = await db.wishItem.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { createdAt: "desc" },
  });

  const items = rows.map((row) => mapWish(row, user.id));
  return NextResponse.json({ items });
}

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter").max(120),
  note: z.string().trim().max(200).optional().nullable(),
});

// POST: Kendi listesine yeni dilek ekle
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

  const row = await db.wishItem.create({
    data: {
      coupleId: user.coupleId,
      ownerId: user.id,
      title: parsed.data.title,
      note: parsed.data.note ?? null,
    },
  });

  // Yeni ekleyen kişi kendi maddesini görüyor; henüz alınmadı.
  return NextResponse.json({ item: mapWish(row, user.id) }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string().min(1),
  isBought: z.boolean(),
});

// PATCH: Gizlice "aldım" işareti koy / kaldır
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const item = await db.wishItem.findFirst({
    where: { id: parsed.data.id, coupleId: user.coupleId },
  });
  if (!item) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });

  await db.wishItem.update({
    where: { id: item.id },
    data: {
      isBought: parsed.data.isBought,
      boughtById: parsed.data.isBought ? user.id : null,
    },
  });

  return NextResponse.json({ ok: true });
}

// DELETE: Dilekçeyi sil (yalnızca liste sahibi)
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });

  const item = await db.wishItem.findFirst({
    where: { id, coupleId: user.coupleId },
  });
  if (!item) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });

  if (item.ownerId !== user.id) {
    return NextResponse.json({ error: "Sadece liste sahibi silebilir" }, { status: 400 });
  }

  await db.wishItem.delete({ where: { id: item.id } });
  return NextResponse.json({ ok: true });
}
