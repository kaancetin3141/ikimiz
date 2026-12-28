import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dayKeyOf } from "@/lib/day";
import { db } from "@/lib/db";
import { notifyPartner } from "@/lib/push";
import { getSessionUser } from "@/lib/session-user";
import { stepSurprise, surpriseSchema, viewSurprise } from "@/lib/surprise";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const TITLES: Record<string, [string, string]> = {
  kavanoz: ["Sana bir aşk kavanozu hazırlandı", "Her gün bir not açabilirsin."],
  kedi: ["Kediyi kurtarma sırası sende", "On sorudan sekizini bil, kafes açılsın."],
  hatira: ["Hatırlıyor musun?", "Fotoğraflarınız ve sorular seni bekliyor."],
};
const MAX_ACTIVE = 12;

// GET: listesi; ?id=... tek sürpriz, fotoğraflarıyla
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId) return fail("Eşleşmen yok");
  const today = dayKeyOf(new Date());
  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const row = await db.surprise.findFirst({ where: { id, coupleId: user.coupleId } });
    return row ? NextResponse.json({ surprise: viewSurprise(row, user.id, today) }) : fail("Bulunamadı", 404);
  }
  const rows = await db.surprise.findMany({ where: { coupleId: user.coupleId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ surprises: rows.map((r) => viewSurprise(r, user.id, today, true)) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId || (user.couple?.members.length ?? 0) < 2) return fail("Önce partnerinle eşleşmelisin");
  const parsed = surpriseSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Geçersiz istek");
  if ((await db.surprise.count({ where: { fromId: user.id } })) >= MAX_ACTIVE) return fail(`En fazla ${MAX_ACTIVE} sürprizin olabilir. Eskilerden birini sil.`);
  const { kind } = parsed.data;
  const row = await db.surprise.create({ data: { coupleId: user.coupleId, fromId: user.id, kind, data: JSON.stringify(parsed.data), startKey: dayKeyOf(new Date()) } });
  const [title, body] = TITLES[kind];
  notifyPartner(user, { title, body: `${user.name}: ${body}`, tag: `surprise-${row.id}`, view: "discover" });
  return NextResponse.json({ id: row.id }, { status: 201 });
}

const stepSchema = z.object({ id: z.string(), step: z.number().int().min(0).default(0), pick: z.number().int().min(0).nullable().default(null) });

// PATCH: partner bugünün notunu açar ya da sıradaki soruyu cevaplar
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId) return fail("Eşleşmen yok");
  const parsed = stepSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Geçersiz istek");
  const { id, step, pick } = parsed.data;
  const row = await db.surprise.findFirst({ where: { id, coupleId: user.coupleId } });
  if (!row) return fail("Bulunamadı", 404);
  if (row.fromId === user.id) return fail("Bunu partnerin için hazırladın");
  const today = dayKeyOf(new Date());
  const progress = stepSurprise(row, today, step, pick);
  if (!progress) return fail(row.kind === "kavanoz" ? "Bugünün notu açıldı, yarın yenisi var" : "Bu soru cevaplandı", 409);
  // Aynı anda iki istek gelirse yalnızca biri işlenir
  const { count } = await db.surprise.updateMany({ where: { id, progress: row.progress }, data: { progress } });
  if (!count) return fail("Tekrar dene", 409);
  const view = viewSurprise({ ...row, progress }, user.id, today);
  if (view.done && view.kind !== "kavanoz")
    notifyPartner(user, { title: `${user.name} tamamladı`, body: `${view.total} soruda ${view.score} doğru.`, tag: `surprise-${id}`, view: "discover" });
  return NextResponse.json({ surprise: view });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const { count } = await db.surprise.deleteMany({ where: { id: req.nextUrl.searchParams.get("id") ?? "", fromId: user.id } });
  return count ? NextResponse.json({ ok: true }) : fail("Bulunamadı", 404);
}
