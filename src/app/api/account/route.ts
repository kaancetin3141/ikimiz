import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";
import { leaveCouple } from "@/lib/leave-couple";

// DELETE: Hesabı ve kişinin yazdığı her şeyi siler. Daha önce ayrıldığı eşleşmelerdeki kayıtları da kapsar.
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  const userId = user.id;

  await db.$transaction(async (tx) => {
    await tx.chatMessage.deleteMany({ where: { fromId: userId } });
    await tx.loveNote.deleteMany({ where: { fromId: userId } });
    await tx.memory.deleteMany({ where: { createdById: userId } });
    await tx.wishItem.deleteMany({ where: { ownerId: userId } });
    await tx.moodEntry.deleteMany({ where: { userId } });
    await tx.dailyAnswer.deleteMany({ where: { userId } });
    await tx.challengeDone.deleteMany({ where: { doneById: userId } });
    await tx.calendarEvent.deleteMany({ where: { createdById: userId } });
    await tx.expense.deleteMany({ where: { createdById: userId } });
    if (user.coupleId) await leaveCouple(tx, userId, user.coupleId);
    await tx.user.delete({ where: { id: userId } });
  });
  return NextResponse.json({ ok: true });
}
