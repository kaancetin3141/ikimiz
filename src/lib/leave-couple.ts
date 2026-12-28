import type { Prisma } from "@prisma/client";
import { generateInviteCode } from "@/lib/session-user";

/** Kişiyi eşleşmeden çıkarır. Son kişi de ayrılınca ortak kayıtlar silinir. */
export async function leaveCouple(tx: Prisma.TransactionClient, userId: string, coupleId: string) {
  await tx.user.update({ where: { id: userId }, data: { coupleId: null } });
  await tx.locationShare.deleteMany({ where: { coupleId, userId } });
  // Yarım kalan oyunlar iki kişiye bağlıdır
  await tx.gameSession.deleteMany({ where: { coupleId } });
  await tx.surprise.deleteMany({ where: { coupleId } });
  // Paylaşım izinleri kişiye değil bu eşleşmeye verilmişti; yeni eşleşmede kapalı başlar
  await tx.presence.deleteMany({ where: { userId } });
  if ((await tx.user.count({ where: { coupleId } })) === 0) {
    await tx.couple.delete({ where: { id: coupleId } });
  } else {
    // Ayrılan kişi eski kodla geri giremesin
    await tx.couple.update({ where: { id: coupleId }, data: { inviteCode: generateInviteCode() } });
  }
}
