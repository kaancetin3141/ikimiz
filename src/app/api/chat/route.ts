import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { notifyPartner } from "@/lib/push";

// GET: Çiftin sohbet mesajları. ?after=<ISO> verilirse yalnızca ondan sonrası (polling).
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const after = req.nextUrl.searchParams.get("after");

  if (after) {
    const afterDate = new Date(after);
    if (Number.isNaN(afterDate.getTime())) {
      return NextResponse.json({ error: "Geçersiz tarih" }, { status: 400 });
    }
    const messages = await db.chatMessage.findMany({
      where: { coupleId: user.coupleId, createdAt: { gt: afterDate } },
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    return NextResponse.json({ messages });
  }

  // İlk yükleme: son 100 mesaj, eskiden yeniye
  const messages = await db.chatMessage.findMany({
    where: { coupleId: user.coupleId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  messages.reverse();

  return NextResponse.json({ messages });
}

const sendSchema = z.object({
  kind: z.enum(["text", "heart", "kiss", "hug", "emoji"]).default("text"),
  // Metin: text için 1-1000 karakter; kalp/öpücük/sarılma için opsiyonel
  text: z.string().trim().max(1000).optional().nullable(),
}).refine(
  (d) => d.kind !== "text" || (d.text != null && d.text.length >= 1 && d.text.length <= 1000),
  { message: "Mesaj boş olamaz (en fazla 1000 karakter)" }
);

// POST: Yeni mesaj gönder
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const parsed = sendSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  const { kind, text } = parsed.data;
  // Kalp/öpücük/sarılmada metin türün adıdır; ekranda çizimi gösterilir
  const fallback =
    kind === "heart" ? "Kalp" : kind === "kiss" ? "Öpücük" : kind === "hug" ? "Sarılma" : "Mesaj";

  const message = await db.chatMessage.create({
    data: {
      coupleId: user.coupleId,
      fromId: user.id,
      kind,
      text: (text && text.length > 0 ? text : kind === "text" ? null : fallback) ?? null,
    },
  });

  notifyPartner(user, { title: user.name, body: (message.text ?? "").slice(0, 140), tag: "chat", view: "chat" });

  return NextResponse.json({ message }, { status: 201 });
}

// DELETE: Kendi mesajını sil
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Mesaj bulunamadı" }, { status: 400 });

  const message = await db.chatMessage.findFirst({
    where: { id, coupleId: user.coupleId },
  });
  if (!message) return NextResponse.json({ error: "Mesaj bulunamadı" }, { status: 400 });
  if (message.fromId !== user.id) {
    return NextResponse.json({ error: "Sadece kendi mesajını silebilirsin" }, { status: 400 });
  }

  await db.chatMessage.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
