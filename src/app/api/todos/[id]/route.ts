import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session-user";

const patchSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  note: z.string().trim().max(400).nullable().optional(),
  list: z.enum(["yapilacak", "hayal"]).optional(),
  assignedToId: z.string().nullable().optional(),
  isDone: z.boolean().optional(),
});

// PATCH: Yapılandırı güncelle / tamamla
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const { id } = await ctx.params;
  const todo = await db.todo.findFirst({ where: { id, coupleId: user.coupleId } });
  if (!todo) return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const { isDone, assignedToId, ...rest } = parsed.data;

  // Görev ataması değişiyorsa üye kontrolü
  if (assignedToId) {
    const member = await db.user.findFirst({
      where: { id: assignedToId, coupleId: user.coupleId },
    });
    if (!member) {
      return NextResponse.json({ error: "Atanan kişi eşleşmende değil" }, { status: 400 });
    }
  }

  let doneData: Record<string, unknown> = {};
  if (typeof isDone === "boolean" && isDone !== todo.isDone) {
    if (isDone) {
      // Sadece atanan kişi tamamlayabilir
      if (todo.assignedToId && todo.assignedToId !== user.id) {
        return NextResponse.json(
          { error: "Bu görev partnerine ait, onun tamamlaması gerek" },
          { status: 403 }
        );
      }
      doneData = { doneById: user.id, doneAt: new Date() };
    } else {
      doneData = { doneById: null, doneAt: null };
    }
  }

  const updated = await db.todo.update({
    where: { id: todo.id },
    data: {
      ...rest,
      assignedToId: assignedToId === undefined ? undefined : assignedToId,
      ...(typeof isDone === "boolean" ? { isDone } : {}),
      ...doneData,
    },
  });

  return NextResponse.json({ todo: updated });
}

// DELETE: Yapılandırayı sil
export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Giriş yapılmadı" }, { status: 401 });
  if (!user.coupleId) return NextResponse.json({ error: "Eşleşmen yok" }, { status: 400 });

  const { id } = await ctx.params;
  const todo = await db.todo.findFirst({ where: { id, coupleId: user.coupleId } });
  if (!todo) return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });

  await db.todo.delete({ where: { id: todo.id } });
  return NextResponse.json({ ok: true });
}
