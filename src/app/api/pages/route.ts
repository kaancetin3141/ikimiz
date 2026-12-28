import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { PAGE_DAYS, type PageData, pageSchema } from "@/lib/shared-page";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const MAX_PAGES = 20;

// GET: paylaştığım sayfalar
export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const now = new Date();
  await db.sharedPage.deleteMany({ where: { expiresAt: { lt: now } } });
  const pages = await db.sharedPage.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { entries: true } } } });
  return NextResponse.json({
    pages: pages.map((p) => {
      const d = JSON.parse(p.data) as PageData;
      return { id: p.id, kind: d.kind, title: "title" in d ? d.title : d.name, count: p._count.entries, expiresAt: p.expiresAt };
    }),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const parsed = pageSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Geçersiz istek");
  if ((await db.sharedPage.count({ where: { ownerId: user.id, expiresAt: { gt: new Date() } } })) >= MAX_PAGES) return fail(`En fazla ${MAX_PAGES} açık sayfan olabilir. Eskilerden birini sil.`);
  const { kind } = parsed.data;
  const page = await db.sharedPage.create({
    data: { id: randomBytes(9).toString("base64url"), ownerId: user.id, kind, data: JSON.stringify(parsed.data), expiresAt: new Date(Date.now() + PAGE_DAYS[kind] * 86_400_000) },
  });
  return NextResponse.json({ id: page.id }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const { count } = await db.sharedPage.deleteMany({ where: { id: req.nextUrl.searchParams.get("id") ?? "", ownerId: user.id } });
  return count ? NextResponse.json({ ok: true }) : fail("Bulunamadı", 404);
}
