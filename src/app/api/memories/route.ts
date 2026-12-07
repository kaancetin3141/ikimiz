import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

// GET: Çiftin tüm anıları (en yeni tarihliler önce)
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const memories = await db.memory.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { happenedAt: "desc" },
  });

  return NextResponse.json({ memories });
}

// Maksimum fotoğraf boyutu (base64 data URL yaklaşık sınırı): ~600 KB
const MAX_IMAGE_LEN = 600_000;

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter").max(120),
  happenedAt: z.string().min(1, "Tarih gerekli").pipe(z.coerce.date()),
  note: z.string().trim().max(500).optional().nullable(),
  icon: z.enum(["kalp", "yildiz", "pasta", "ucak", "muzik", "kamera", "kahve", "yaprak"]).default("kalp"),
  // İstemcide küçültülmüş JPEG data URL (data:image/jpeg;base64,...)
  image: z
    .string()
    .regex(/^data:image\/(jpeg|png|webp);base64,/, "Geçersiz görsel formatı")
    .max(MAX_IMAGE_LEN, "Fotoğraf çok büyük")
    .optional()
    .nullable(),
});

// POST: Yeni anı ekle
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

  const memory = await db.memory.create({
    data: {
      coupleId: user.coupleId,
      title: parsed.data.title,
      happenedAt: parsed.data.happenedAt,
      note: parsed.data.note ?? null,
      icon: parsed.data.icon,
      image: parsed.data.image ?? null,
      createdById: user.id,
    },
  });

  return NextResponse.json({ memory }, { status: 201 });
}

// DELETE: Anıyı sil (yalnızca ekleyen kişi silebilir)
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Anı bulunamadı" }, { status: 400 });

  const memory = await db.memory.findFirst({
    where: { id, coupleId: user.coupleId },
  });
  if (!memory) return NextResponse.json({ error: "Anı bulunamadı" }, { status: 400 });
  if (memory.createdById !== user.id) {
    return NextResponse.json({ error: "Sadece anıyı ekleyen silebilir" }, { status: 400 });
  }

  await db.memory.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
