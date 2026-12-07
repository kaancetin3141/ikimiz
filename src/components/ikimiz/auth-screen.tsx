"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Heart, Lock, Loader2, Mail, User, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeartLogo } from "@/components/ikimiz/heart-logo";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const FLOATING_HEARTS = [
  { left: "12%", top: "18%", size: 18, delay: 0, duration: 7 },
  { left: "78%", top: "12%", size: 26, delay: 1.2, duration: 9 },
  { left: "60%", top: "70%", size: 14, delay: 0.6, duration: 6 },
  { left: "25%", top: "78%", size: 22, delay: 2, duration: 8 },
  { left: "88%", top: "52%", size: 12, delay: 1.5, duration: 7.5 },
  { left: "42%", top: "35%", size: 10, delay: 0.3, duration: 6.5 },
  { left: "8%", top: "60%", size: 16, delay: 2.4, duration: 8.5 },
];

function FloatingHearts() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {FLOATING_HEARTS.map((h, i) => (
        <motion.div
          key={i}
          className="absolute text-white/25"
          style={{ left: h.left, top: h.top }}
          animate={{
            y: [0, -28, 0],
            x: [0, 10, -6, 0],
            opacity: [0.2, 0.5, 0.2],
            scale: [1, 1.12, 1],
          }}
          transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <Heart style={{ width: h.size, height: h.size }} fill="currentColor" strokeWidth={0} />
        </motion.div>
      ))}
    </div>
  );
}

export function AuthScreen() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);

  // Giriş formu
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Kayıt formu
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: loginEmail,
        password: loginPassword,
      });
      if (res?.error) {
        toast({
          title: "Giriş başarısız",
          description: "E-posta veya şifre hatalı. Tekrar dene.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (regName.trim().length < 2) {
      toast({ title: "İsmin en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    if (regPassword.length < 6) {
      toast({ title: "Şifre en az 6 karakter olmalı", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await api("/api/register", {
        method: "POST",
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });
      // Kayıt sonrası otomatik giriş
      const res = await signIn("credentials", {
        redirect: false,
        email: regEmail.trim(),
        password: regPassword,
      });
      if (res?.error) {
        toast({ title: "Kayıt oldu ama giriş yapılamadı", description: "Giriş yapmayı dene.", variant: "destructive" });
        setTab("login");
      } else {
        toast({ title: `Hoş geldin ${regName.trim()}!`, description: "Şimdi partnerinle eşleşebilirsin." });
      }
    } catch (err) {
      toast({
        title: "Kayıt başarısız",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Sol: marka paneli */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-rose-400 via-rose-500 to-rose-700 p-12 text-white">
        <FloatingHearts />
        <div className="relative">
          <div className="flex items-center gap-3">
            <HeartLogo className="h-12 w-12" />
            <span className="font-display text-4xl font-bold italic">İkimiz</span>
          </div>
          <p className="mt-3 text-rose-100 text-lg">İkinizin ortak alanı</p>
        </div>

        <div className="relative max-w-md">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display text-5xl font-bold leading-tight"
          >
            Aşkınız için
            <br />
            ortak bir ev.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-4 text-rose-100 text-lg leading-relaxed"
          >
            Yapılacaklar listeniz, önemli günleriniz, kazı kazı date önerileriniz ve
            oyunlarınız. Hepsi tek uygulamada, sadece ikiniz için.
          </motion.p>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-rose-100">
          <ShieldCheck className="h-4 w-4" />
          <span>Verileriniz yalnızca ikinize aittir</span>
        </div>
      </div>

      {/* Sağ: form paneli */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="flex items-center justify-center gap-2.5">
              <HeartLogo className="h-11 w-11" />
              <span className="font-display text-3xl font-bold">İkimiz</span>
            </div>
            <p className="mt-2 text-muted-foreground">İkinizin ortak alanı</p>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Giriş Yap</TabsTrigger>
              <TabsTrigger value="register">Kayıt Ol</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">E-posta</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="ornek@mail.com"
                      className="pl-10"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Şifreniz"
                      className="pl-10"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  Giriş Yap
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-name">Adın</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="Adını yaz"
                      className="pl-10"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      autoComplete="name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">E-posta</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="ornek@mail.com"
                      className="pl-10"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reg-password"
                      type="password"
                      placeholder="En az 6 karakter"
                      className="pl-10"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
                  Hesabımı Oluştur
                </Button>
                <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verileriniz yalnızca ikinize aittir
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
