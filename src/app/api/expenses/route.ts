import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { dayKeyOf, isDayKey } from "@/lib/day";
import { balanceFor, EXPENSE_CATEGORIES, MAX_AMOUNT, SETTLEMENT } from "@/lib/expenses";
import { getSessionUser } from "@/lib/session-user";
import type { ExpenseData } from "@/lib/app-types";

const SELECT = {
  id: true,
  title: true,
  amount: true,
  category: true,
  split: true,
  dayKey: true,
  paidById: true,
  otherId: true,
} as const;

// GET: Harcamalar. Yalnızca görüntüleyenin taraf olduğu kayıtlar; eski bir eşleşmenin hesabı yeni partnere görünmez.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const expenses: ExpenseData[] = await db.expense.findMany({
    where: { coupleId: user.coupleId, OR: [{ paidById: user.id }, { otherId: user.id }] },
    orderBy: [{ dayKey: "desc" }, { createdAt: "desc" }],
    select: SELECT,
  });
  return NextResponse.json({ expenses });
}

const createSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter olmalı").max(80),
  amount: z.number().int().positive("Tutar sıfırdan büyük olmalı").max(MAX_AMOUNT, "Tutar çok büyük"),
  category: z.enum(EXPENSE_CATEGORIES).default("diger"),
  split: z.enum(["yari", "tam"]).default("yari"),
  dayKey: z.string().refine(isDayKey, "Geçersiz tarih"),
  paidByMe: z.boolean(),
});

// POST: Harcama ekle; { settle: true } gelirse açık bakiyeyi kapatan ödeme kaydı oluşturur
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });
  const coupleId = user.coupleId;
  const partner = user.couple?.members.find((m) => m.id !== user.id);
  if (!partner) return NextResponse.json({ error: "Harcama paylaşmak için önce partnerin katılmalı" }, { status: 400 });

  const body = await req.json().catch(() => ({}));

  if (body?.settle === true) {
    // Tutar burada hesaplanır: iki partner aynı anda basarsa ikincisi sıfır bakiye görür
    const expense: ExpenseData | null = await db.$transaction(async (tx) => {
      const rows = await tx.expense.findMany({ where: { coupleId }, select: SELECT });
      const balance = balanceFor(rows, user.id, partner.id);
      if (balance === 0) return null;
      const debtor = balance > 0 ? partner.id : user.id;
      return tx.expense.create({
        data: {
          coupleId,
          createdById: user.id,
          title: "Ödeşme",
          amount: Math.abs(balance),
          category: SETTLEMENT,
          split: "tam",
          dayKey: dayKeyOf(new Date()),
          paidById: debtor,
          otherId: debtor === user.id ? partner.id : user.id,
        },
        select: SELECT,
      });
    });
    if (!expense) return NextResponse.json({ error: "Zaten ödeşmişsiniz" }, { status: 409 });
    return NextResponse.json({ expense }, { status: 201 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Geçersiz istek" }, { status: 400 });
  }
  const { paidByMe, ...data } = parsed.data;
  const expense: ExpenseData = await db.expense.create({
    data: {
      ...data,
      coupleId,
      createdById: user.id,
      paidById: paidByMe ? user.id : partner.id,
      otherId: paidByMe ? partner.id : user.id,
    },
    select: SELECT,
  });
  return NextResponse.json({ expense }, { status: 201 });
}

// DELETE: Kaydı sil (taraf olan iki partner de silebilir)
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  const { count } = await db.expense.deleteMany({
    where: { id, coupleId: user.coupleId, OR: [{ paidById: user.id }, { otherId: user.id }] },
  });
  if (!count) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
