import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const schema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        guess: z.string().trim().min(1, "Tahmin boş olamaz").max(200),
        isCorrect: z.boolean(),
      })
    )
    .min(1, "Cevaplar eksik"),
});

// POST: Partnerin testine tahminlerini gönder
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const { id } = await ctx.params;
  const quiz = await db.quiz.findFirst({
    where: { id, coupleId: user.coupleId },
    include: { questions: true },
  });
  if (!quiz) return NextResponse.json({ error: "Test bulunamadı" }, { status: 404 });

  // Sadece tahmin eden partner cevaplayabilir ve test bekliyor durumunda olmalı
  if (quiz.creatorId === user.id) {
    return NextResponse.json({ error: "Kendi testini tahmin edemezsin" }, { status: 400 });
  }
  if (quiz.status !== "bekliyor") {
    return NextResponse.json({ error: "Bu test zaten cevaplanmış" }, { status: 400 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz istek" },
      { status: 400 }
    );
  }

  // Her soru tam bir kez cevaplanmalı, yoksa puan soru sayısını aşabilir
  const answered = new Set(parsed.data.answers.map((a) => a.questionId));
  if (
    parsed.data.answers.length !== quiz.questions.length ||
    !quiz.questions.every((q) => answered.has(q.id))
  ) {
    return NextResponse.json({ error: "Cevaplar testle eşleşmiyor" }, { status: 400 });
  }

  const score = parsed.data.answers.filter((a) => a.isCorrect).length;

  await Promise.all(
    parsed.data.answers.map((a) =>
      db.quizQuestion.update({
        where: { id: a.questionId },
        data: { guesserAnswer: a.guess, isCorrect: a.isCorrect },
      })
    )
  );

  await db.quiz.update({
    where: { id: quiz.id },
    data: { status: "tamamlandi", score },
  });

  return NextResponse.json({ ok: true, score, total: parsed.data.answers.length });
}
