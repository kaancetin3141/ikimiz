"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Heart,
  HeartHandshake,
  KeyRound,
  Loader2,
  MessageCircle,
  PartyPopper,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { DeleteAccountButton } from "@/components/ikimiz/delete-account-button";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import type { CoupleData } from "@/lib/app-types";

export function PairScreen() {
  const { toast } = useToast();
  const { me, refreshCouple } = useIkimizStore();
  const [mode, setMode] = useState<"choose" | "created">("choose");
  const [couple, setCouple] = useState<CoupleData | null>(null);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);

  // Kod ekranındayken partnerin katılması için periyodik kontrol
  // (store'u hemen güncellemeden, yalnızca partner katıldığında)
  useEffect(() => {
    if (mode !== "created" || !couple) return;
    let active = true;
    const interval = setInterval(async () => {
      try {
        const data = await api<{ couple: { partner: { id: string; name: string } | null } | null }>(
          "/api/couple"
        );
        const partner = data.couple?.partner ?? null;
        if (active && partner) {
          clearInterval(interval);
          toast({
            title: `${partner.name} katıldı!`,
            description: "Eşleşmeniz tamamlandı. İyi eğlenceler!",
          });
          // Store'u güncelle: uygulama otomatik açılır
          await refreshCouple();
        }
      } catch {
        // sessiz geç
      }
    }, 4000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [mode, couple, refreshCouple, toast]);

  async function handleCreate() {
    setCreating(true);
    try {
      const data = await api<{ couple: CoupleData }>("/api/couple", {
        method: "POST",
        body: JSON.stringify({ startDate: startDate || null }),
      });
      setCouple(data.couple);
      setMode("created");
      // Store henüz güncellenmiyor: kullanıcı davet kodunu görsün.
      // "Uygulamaya Geç" dediginde refreshCouple çağrılacak.
    } catch (err) {
      toast({
        title: "Eşleşme oluşturulamadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 6) {
      toast({ title: "Kod 6 haneli olmalı", variant: "destructive" });
      return;
    }
    setJoining(true);
    try {
      await api("/api/couple/join", { method: "POST", body: JSON.stringify({ code }) });
      await refreshCouple();
      toast({ title: "Eşleştiniz!", description: "Hoş geldiniz, ikinize iyi eğlenceler." });
    } catch (err) {
      toast({
        title: "Katılınamadı",
        description: err instanceof Error ? err.message : "Kodu kontrol edip tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setJoining(false);
    }
  }

  function handleCopy() {
    if (!couple) return;
    navigator.clipboard.writeText(couple.inviteCode).then(() => {
      setCopied(true);
      toast({ title: "Kod kopyalandı", description: "Partnerine gönderabilirsin." });
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 to-background dark:from-rose-950/30 dark:to-background flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 mb-4"
          >
            <HeartHandshake className="h-8 w-8" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold">
            {mode === "created" ? "Davet kodun hazır!" : `Merhaba ${me?.name ?? ""}!`}
          </h1>
          <p className="text-muted-foreground mt-2">
            {mode === "created"
              ? "Partnerin uygulamaya kayıt olup bu kodla katılınca eşleşmeniz tamamlanacak."
              : "İkinizi birbirinize bağlayalım. Bir davet kodu üret ya da partnerinden gelen koda katıl."}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {mode === "choose" ? (
            <motion.div
              key="choose"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-4"
            >
              <Card className="border-primary/20 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Sparkles className="h-5 w-5 text-primary" />
                    İlişkimizi Başlat
                  </CardTitle>
                  <CardDescription>
                    Kendi davet kodunu oluştur, partnerine gönder. İstersen başlangıç tarihinizi de
                    şimdi belirleyebilirsin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">İlişki başlangıç tarihiniz (opsiyonel)</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      max={new Date().toISOString().slice(0, 10)}
                    />
                  </div>
                  <Button onClick={handleCreate} disabled={creating} className="w-full" size="lg">
                    {creating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className="h-4 w-4" />
                    )}
                    Davet Kodu Üret
                  </Button>
                </CardContent>
              </Card>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">veya</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <KeyRound className="h-5 w-5 text-primary" />
                    Kodla Katıl
                  </CardTitle>
                  <CardDescription>Partnerinin ürettiği 6 haneli kodu gir.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleJoin} className="flex gap-2">
                    <Input
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="ABC123"
                      maxLength={6}
                      className="text-center text-lg font-mono tracking-[0.5em] uppercase"
                    />
                    <Button type="submit" disabled={joining} size="lg">
                      {joining ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="created"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="overflow-hidden border-primary/30">
                <div className="bg-gradient-to-br from-rose-500 to-rose-700 p-8 text-center text-white">
                  <PartyPopper className="h-10 w-10 mx-auto mb-3 opacity-90" />
                  <p className="text-rose-100 text-sm font-medium">Sizin davet kodunuz</p>
                  <p className="font-mono text-5xl font-bold tracking-[0.3em] mt-2 select-all">
                    {couple?.inviteCode}
                  </p>
                </div>
                <CardContent className="p-6 space-y-4">
                  <p className="text-sm text-muted-foreground text-center">
                    Partnerin kayıt olduktan sonra bu kodu girmesi yeterli. Sen beklemeden
                    uygulamayı kullanmaya başlayabilirsin.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? "Kopyalandı" : "Kodu Kopyala"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const text = encodeURIComponent(
                          `İkimiz'e katıl! İkinizin ortak alanı sizi bekliyor. Davet kodu: ${couple?.inviteCode}`
                        );
                        window.open(`https://wa.me/?text=${text}`, "_blank");
                      }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp ile Gönder
                    </Button>
                  </div>
                  <Button className="w-full" size="lg" onClick={() => refreshCouple()}>
                    Uygulamaya Geç
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
        <DeleteAccountButton className="mx-auto mt-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors" />
      </div>
    </div>
  );
}
