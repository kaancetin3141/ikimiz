import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { randomBytes } from "crypto";
import { checkRateLimit } from "@/lib/rate-limit";

// NEXTAUTH_SECRET yoksa süreç başına rastgele üretilir: depo herkese açık olduğu için sabit
// bir yedek, oturumların taklit edilmesine izin verirdi. Bu durumda yeniden başlatma herkesi
// çıkışa düşürür. globalThis, route paketleri arasında aynı değerin kullanılmasını sağlar.
const shared = globalThis as unknown as { ikimizSecret?: string };
function authSecret(): string {
  if (process.env.NEXTAUTH_SECRET) return process.env.NEXTAUTH_SECRET;
  if (!shared.ikimizSecret) {
    console.warn("NEXTAUTH_SECRET tanımlı değil: yeniden başlatınca herkes çıkışa düşer.");
    shared.ikimizSecret = randomBytes(32).toString("hex");
  }
  return shared.ikimizSecret;
}

export const authOptions: NextAuthOptions = {
  // Tüm route'larda aynı kalması için açık secret (NEXTAUTH_SECRET)
  secret: authSecret(),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 gün
  },
  providers: [
    CredentialsProvider({
      name: "Bilgiler",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase().trim();
        if (!checkRateLimit(`login:${email}`, 10, 10 * 60_000).allowed) return null;
        const user = await db.user.findUnique({ where: { email } });
        if (!user) return null;
        if (!verifyPassword(credentials.password, user.passwordHash)) return null;
        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
};
