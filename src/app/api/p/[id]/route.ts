import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { getSessionUser } from "@/lib/session-user";
import { entrySchema, type PageData, quizScore, viewPage } from "@/lib/shared-page";

// Bağlantıyı bilen herkese açık uç: giriş istemez, hız sınırı ve içerik sınırı vardır.
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const MAX_ENTRIES = 200;
type Ctx = { params: Promise<{ id: string }> };

const load = async (id: string) => db.sharedPage.findFirst({ where: { id, expiresAt: { gt: new Date() } }, include: { entries: { orderBy: { createdAt: "asc" } } } });

export async function GET(_req: NextRequest, { params }: Ctx) {
  const page = await load((await params).id);
  if (!page) return fail("Bu sayfa bulunamadı ya da süresi doldu", 404);
  const user = await getSessionUser();
  const owner = user?.id === page.ownerId;
  return NextResponse.json({ owner, page: viewPage(JSON.parse(page.data) as PageData, page.entries, owner) });
}

const bodySchema = z.object({ author: z.string().trim().min(1, "Adını yaz").max(30), entry: z.unknown() });

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!checkRateLimit(`page:${clientIp(req)}`, 20, 10 * 60_000).allowed) return fail("Çok fazla deneme. Biraz sonra tekrar dene.", 429);
  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Geçersiz istek");
  const page = await load(id);
  if (!page) return fail("Bu sayfa bulunamadı ya da süresi doldu", 404);
  if (page.entries.length >= MAX_ENTRIES) return fail("Bu sayfa doldu");
  const d = JSON.parse(page.data) as PageData;
  const entry = entrySchema[d.kind].safeParse(parsed.data.entry);
  if (!entry.success) return fail(entry.error.issues[0]?.message ?? "Geçersiz istek");
  const { author } = parsed.data;
  let slot: string = randomUUID();
  if (d.kind === "enler") {
    const { votes } = entry.data as { votes: number[] };
    if (!d.people.includes(author)) return fail("Listeden adını seç");
    if (votes.length !== d.awards.length || votes.some((v) => v >= d.people.length)) return fail("Bütün ödüllere oy ver");
    slot = author;
  }
  if (d.kind === "test" && (entry.data as { answers: number[] }).answers.length !== d.questions.length) return fail("Bütün soruları cevapla");
  try {
    await db.sharedEntry.create({ data: { pageId: id, author, slot, data: JSON.stringify(entry.data) } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return fail("Bu isimle oy verilmiş", 409);
    throw err;
  }
  const fresh = await load(id);
  const user = await getSessionUser();
  const owner = user?.id === page.ownerId;
  const own = d.kind === "test" ? { score: quizScore(d, (entry.data as { answers: number[] }).answers), key: d.questions.map((q) => q.a) } : null;
  return NextResponse.json({ owner, page: viewPage(d, fresh?.entries ?? [], owner), own }, { status: 201 });
}

// DELETE: sayfa sahibi uygunsuz bir kaydı siler
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const { count } = await db.sharedEntry.deleteMany({ where: { id: req.nextUrl.searchParams.get("entry") ?? "", page: { id: (await params).id, ownerId: user.id } } });
  return count ? NextResponse.json({ ok: true }) : fail("Bulunamadı", 404);
}
