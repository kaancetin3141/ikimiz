import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

// GET: Çiftin "Beni Tanı" testleri
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const quizzes = await db.quiz.findMany({
    where: { coupleId: user.coupleId },
    include: { questions: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    quizzes: quizzes.map((q) => ({
      id: q.id,
      creatorId: q.creatorId,
      status: q.status,
      score: q.score,
      questionCount: q.questions.length,
      createdAt: q.createdAt,
      // Cevaplar yalnızca test tamamlandığında ya da kendisi tahmin ediyorsa açılır
      questions:
        q.status === "tamamlandi" || q.creatorId !== user.id
          ? q.questions
          : q.questions.map((question) => ({
              id: question.id,
              quizId: question.quizId,
              question: question.question,
              creatorAnswer: null,
              guesserAnswer: question.guesserAnswer,
              isCorrect: question.isCorrect,
              order: question.order,
            })),
    })),
  });
}

const createSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().trim().min(3, "Soru çok kısa").max(200),
        answer: z.string().trim().min(1, "Cevap boş olamaz").max(200),
      })
    )
    .min(3, "En az 3 soru gerekli")
    .max(8, "En fazla 8 soru"),
});

// POST: Yeni "Beni Tanı" testi oluştur (cevaplayanın bilgisiyle)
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

  const quiz = await db.quiz.create({
    data: {
      coupleId: user.coupleId,
      creatorId: user.id,
      status: "bekliyor",
      questions: {
        create: parsed.data.questions.map((q, i) => ({
          question: q.question,
          creatorAnswer: q.answer,
          order: i,
        })),
      },
    },
    include: { questions: { orderBy: { order: "asc" } } },
  });

  return NextResponse.json({ quiz }, { status: 201 });
}
