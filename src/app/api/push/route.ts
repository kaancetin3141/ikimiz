import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { getPushPublicKey, sendPush } from "@/lib/push";
import { isPushEndpoint } from "@/lib/push-hosts";
import { checkRateLimit } from "@/lib/rate-limit";

const unauthorized = () => NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });

// GET: Tarayıcının abone olurken kullanacağı açık anahtar
export async function GET() {
  if (!(await getSessionUser())) return unauthorized();
  return NextResponse.json({ publicKey: await getPushPublicKey() });
}

const subscribeSchema = z.object({
  endpoint: z.string().max(1000).refine(isPushEndpoint, "Geçersiz bildirim adresi"),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(200) }),
});

// POST: Bu cihazı bildirimlere kaydet (cihaz başka hesaptaysa bu hesaba geçer)
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const parsed = subscribeSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });

  const data = { userId: user.id, ...parsed.data.keys };
  await db.pushEndpoint.upsert({
    where: { endpoint: parsed.data.endpoint },
    create: { endpoint: parsed.data.endpoint, ...data },
    update: data,
  });
  return NextResponse.json({ ok: true });
}

// PUT: Kendi cihazlarıma deneme bildirimi
export async function PUT() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (!checkRateLimit(`push-test:${user.id}`, 5, 60_000).allowed) {
    return NextResponse.json({ error: "Biraz bekleyip tekrar dene" }, { status: 429 });
  }
  const sent = await sendPush(user.id, {
    title: "İkimiz",
    body: "Bildirimler çalışıyor 🎉",
    tag: "test",
    view: "profile",
  });
  return NextResponse.json({ sent });
}

// DELETE: Bu cihazın kaydını sil
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const endpoint = req.nextUrl.searchParams.get("endpoint") ?? "";
  await db.pushEndpoint.deleteMany({ where: { endpoint, userId: user.id } });
  return NextResponse.json({ ok: true });
}
