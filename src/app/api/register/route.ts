import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().trim().min(2, "İsim en az 2 karakter olmalı").max(40, "İsim en fazla 40 karakter olabilir"),
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı").max(72, "Şifre en fazla 72 karakter olabilir"),
});

export async function POST(req: Request) {
  try {
    if (!checkRateLimit(`register:${clientIp(req)}`, 10, 10 * 60_000).allowed) {
      return NextResponse.json({ error: "Çok fazla deneme. 10 dakika sonra tekrar dene." }, { status: 429 });
    }
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz bilgi" },
        { status: 400 }
      );
    }
    const { name, email, password } = parsed.data;

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene." },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: { name, email, passwordHash: hashPassword(password) },
      select: { id: true, name: true, email: true },
    });

    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Kayıt sırasında bir sorun oluştu" }, { status: 500 });
  }
}
