"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarHeart,
  Check,
  Copy,
  Heart,
  HeartCrack,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { NotificationCard } from "@/components/ikimiz/notification-card";
import { DeleteAccountButton } from "@/components/ikimiz/delete-account-button";
import { api } from "@/lib/api";
import { leaveApp } from "@/lib/sign-out";
import { useIkimizStore } from "@/lib/store";
import { daysSince, formatTR } from "@/lib/dates";

export function ProfileView() {
  const { toast } = useToast();
  const { resolvedTheme, setTheme } = useTheme();
  const { me, couple, todos, favorites, doneDates, quizzes, refreshCouple, refreshDays, reset, bootstrap } =
    useIkimizStore();
  const [dateValue, setDateValue] = useState(couple?.startDate ? couple.startDate.slice(0, 10) : "");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  async function saveStartDate() {
    setSaving(true);
    try {
      await api("/api/couple", {
        method: "PATCH",
        body: JSON.stringify({ startDate: dateValue ? new Date(dateValue + "T12:00:00").toISOString() : null }),
      });
      await Promise.all([refreshCouple(), refreshDays()]);
      toast({ title: dateValue ? "Başlangıç tarihi güncellendi" : "Başlangıç tarihi kaldırıldı" });
    } catch (err) {
      toast({
        title: "Kaydedilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function leaveCouple() {
    try {
      await api("/api/couple", { method: "DELETE" });
      reset();
      await bootstrap();
      toast({ title: "Eşleşmeden ayrıldın" });
    } catch (err) {
      toast({
        title: "Ayrılamadın",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    }
  }

  function copyCode() {
    if (!couple) return;
    navigator.clipboard.writeText(couple.inviteCode).then(() => {
      setCopied(true);
      toast({ title: "Kod kopyalandı" });
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const doneTodoCount = todos?.filter((t) => t.isDone).length ?? 0;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <UserIcon className="h-6 w-6 text-primary" />
          Profil
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Eşleşmeniz ve ilişkinizin küçük karnesi.</p>
      </div>

      {/* Çift kartı */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-rose-500 via-rose-600 to-rose-700 text-white">
          <div className="heart-pattern absolute inset-0 opacity-30" aria-hidden="true" />
          <CardContent className="relative p-6">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <div className="text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur text-2xl font-bold">
                  {me?.name?.charAt(0).toLocaleUpperCase("tr-TR")}
                </div>
                <p className="mt-2 font-semibold text-sm">{me?.name}</p>
                <p className="text-[11px] text-rose-100">sen</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="text-white/90"
              >
                <Heart className="h-7 w-7" fill="currentColor" />
              </motion.div>
              <div className="text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur text-2xl font-bold">
                  {couple?.partner
                    ? couple.partner.name.charAt(0).toLocaleUpperCase("tr-TR")
                    : "?"}
                </div>
                <p className="mt-2 font-semibold text-sm">{couple?.partner?.name ?? "Bekleniyor"}</p>
                <p className="text-[11px] text-rose-100">{couple?.partner ? "partnerin" : "partnerin katılınca"}</p>
              </div>
            </div>
            {couple?.startDate && (
              <p className="mt-5 text-center text-sm text-rose-100">
                {formatTR(couple.startDate)} tarihinden beri{" "}
                <span className="font-bold text-white">
                  {daysSince(couple.startDate).toLocaleString("tr-TR")} gün
                </span>
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <NotificationCard />

      {/* Başlangıç tarihi düzenleme */}
      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CalendarHeart className="h-4.5 w-4.5 text-primary" />
            İlişki başlangıç tarihi
          </div>
          <div className="flex gap-2">
            <Input
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              aria-label="İlişki başlangıç tarihi"
            />
            <Button onClick={saveStartDate} disabled={saving || (!dateValue && !couple?.startDate)} className="shrink-0">
              {saving ? "..." : "Kaydet"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Bu tarih, birlikte geçen gün sayacını ve kilometre taşlarını besler.
          </p>
        </CardContent>
      </Card>

      {/* Davet kodu (partner bekliyorsa) */}
      {!couple?.partner && (
        <Card className="border-primary/30">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <KeyRound className="h-4.5 w-4.5 text-primary" />
              Davet kodun
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-3xl font-bold tracking-[0.25em] text-primary select-all">
                {couple?.inviteCode}
              </span>
              <Button variant="outline" size="icon" onClick={copyCode} aria-label="Kodu kopyala">
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Partnerin kayıt olup bu kodla katıldığında eşleşmeniz tamamlanır. Partnerin de kod
              ürettiyse aşağıdan eşleşmeden ayrıl ve onun kodunu gir.
            </p>
          </CardContent>
        </Card>
      )}

      {/* İstatistikler */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Görev", value: `${doneTodoCount}/${todos?.length ?? 0}` },
          { label: "Favori date", value: favorites?.length ?? 0 },
          { label: "Yapılan date", value: doneDates?.length ?? 0 },
          { label: "Test", value: quizzes?.length ?? 0 },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tema + çıkış */}
      <Card>
        <CardContent className="p-2">
          <div className="flex items-center justify-between px-3 py-2.5">
            <div className="flex items-center gap-2.5 text-sm font-medium">
              {resolvedTheme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Görünüm
            </div>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={resolvedTheme !== "dark" ? "default" : "ghost"}
                onClick={() => setTheme("light")}
              >
                Açık
              </Button>
              <Button
                size="sm"
                variant={resolvedTheme === "dark" ? "default" : "ghost"}
                onClick={() => setTheme("dark")}
              >
                Koyu
              </Button>
            </div>
          </div>
          <div className="border-t" />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors">
                <HeartCrack className="h-4 w-4" />
                Eşleşmeden Ayrıl
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Eşleşmeden ayrılmak istiyor musun?</AlertDialogTitle>
                <AlertDialogDescription>
                  {couple?.partner
                    ? `Ortak anılar, notlar ve sohbet ${couple.partner.name} tarafında kalır, sen artık göremezsin. Konum paylaşımın silinir.`
                    : "Eşleşmende başka kimse yok. Buraya eklediğin her şey kalıcı olarak silinir."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Vazgeç</AlertDialogCancel>
                <AlertDialogAction onClick={leaveCouple}>Ayrıl</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <div className="border-t" />
          <button
            onClick={() => void leaveApp()}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </button>
          <div className="border-t" />
          <DeleteAccountButton className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 rounded-b-xl transition-colors" />
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Badge variant="secondary">İkimiz v1.0</Badge>
        <span>Verileriniz yalnızca ikinize aittir.</span>
      </div>
    </div>
  );
}
