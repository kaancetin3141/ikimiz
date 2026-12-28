import { NextResponse } from "next/server";
import { z } from "zod";
import { POLLS } from "@/lib/content/polls";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

// GET: oy verilen anketlerin sonuçları. Oy vermeden sonuç görünmez.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const partner = user.couple?.members.find((m) => m.id !== user.id);
  const [mine, theirs, counts] = await Promise.all([
    db.pollVote.findMany({ where: { userId: user.id } }),
    partner ? db.pollVote.findMany({ where: { userId: partner.id } }) : [],
    db.pollVote.groupBy({ by: ["pollId", "choice"], _count: true }),
  ]);
  return NextResponse.json({
    votes: mine.map((v) => ({
      pollId: v.pollId,
      choice: v.choice,
      partner: theirs.find((t) => t.pollId === v.pollId)?.choice ?? null,
      counts: (POLLS.find((p) => p.id === v.pollId)?.o ?? []).map((_, i) => counts.find((c) => c.pollId === v.pollId && c.choice === i)?._count ?? 0),
    })),
  });
}

const schema = z.object({ pollId: z.string(), choice: z.number().int().min(0) });

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  const poll = parsed.success && POLLS.find((p) => p.id === parsed.data.pollId);
  if (!parsed.success || !poll || parsed.data.choice >= poll.o.length) return fail("Geçersiz oy");
  const { pollId, choice } = parsed.data;
  await db.pollVote.upsert({ where: { userId_pollId: { userId: user.id, pollId } }, create: { userId: user.id, pollId, choice }, update: { choice } });
  return NextResponse.json({ ok: true });
}
