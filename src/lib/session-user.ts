import { randomInt } from "crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  coupleId: string | null;
  couple: {
    id: string;
    inviteCode: string;
    startDate: Date | null;
    members: { id: string; name: string }[];
  } | null;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    include: {
      couple: { include: { users: { select: { id: true, name: true } } } },
    },
  });
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    coupleId: user.coupleId,
    couple: user.couple
      ? {
          id: user.couple.id,
          inviteCode: user.couple.inviteCode,
          startDate: user.couple.startDate,
          members: user.couple.users.map((m) => ({ id: m.id, name: m.name })),
        }
      : null,
  };
}

export function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[randomInt(chars.length)];
  }
  return code;
}
