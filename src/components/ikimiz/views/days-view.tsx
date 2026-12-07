"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Cake,
  CalendarHeart,
  Gem,
  Gift,
  Heart,
  Music,
  Plane,
  Plus,
  Star,
  Sun,
  Trash2,
  Repeat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { countdownLabel, daysUntil, formatTR, nextOccurrence } from "@/lib/dates";

const DAY_ICONS: Record<string, { icon: React.ElementType; label: string; className: string }> = {
  kalp: { icon: Heart, label: "Kalp", className: "bg-rose-500/10 text-rose-500" },
  pasta: { icon: Cake, label: "Pasta", className: "bg-amber-500/10 text-amber-500" },
  yuzuk: { icon: Gem, label: "Yüzük", className: "bg-pink-500/10 text-pink-500" },
  yildiz: { icon: Star, label: "Yıldız", className: "bg-yellow-500/10 text-yellow-500" },
  hediye: { icon: Gift, label: "Hediye", className: "bg-red-500/10 text-red-500" },
  ucak: { icon: Plane, label: "Seyahat", className: "bg-sky-500/10 text-sky-500" },
  muzik: { icon: Music, label: "Müzik", className: "bg-violet-500/10 text-violet-500" },
  gunes: { icon: Sun, label: "Güneş", className: "bg-orange-500/10 text-orange-500" },
};

export function DaysView() {
  const { toast } = useToast();
  const { days, refreshDays } = useIkimizStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [icon, setIcon] = useState("kalp");
  const [note, setNote] = useState("");
  const [repeats, setRepeats] = useState(true);
  const [saving, setSaving] = useState(false);

  const sorted = useMemo(() => {
    const list = (days ?? []).map((d) => {
      const next = nextOccurrence(d.date, d.repeats);
      return { ...d, next, diff: daysUntil(next) };
    });
    return list.sort((a, b) => {
      if (a.diff >= 0 && b.diff >= 0) return a.diff - b.diff;
      if (a.diff >= 0) return -1;
      if (b.diff >= 0) return 1;
      return a.next.getTime() - b.next.getTime();
    });
  }, [days]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      toast({ title: "Başlık en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    if (!date) {
      toast({ title: "Tarih seçmelisin", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await api("/api/days", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          date: new Date(date + "T12:00:00").toISOString(),
          icon,
          note: note.trim() || null,
          repeats,
        }),
      });
      await refreshDays();
      toast({ title: "Özel gün eklendi", description: "Günü yaklaştıkça hatırlayacaksınız." });
      setOpen(false);
      setTitle("");
      setDate("");
      setIcon("kalp");
      setNote("");
      setRepeats(true);
    } catch (err) {
      toast({
        title: "Eklenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/api/days/${id}`, { method: "DELETE" });
      await refreshDays();
    } catch (err) {
      toast({
        title: "Silinemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <CalendarHeart className="h-6 w-6 text-primary" />
            Önemli Günler
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Yıldönümleri, doğum günleri ve sizin özel günleriniz. Asla unutulmayacak.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="shrink-0">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Gün Ekle</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] overflow-y-auto scroll-thin">
            <DialogHeader>
              <DialogTitle>Yeni Özel Gün</DialogTitle>
              <DialogDescription>
                Yıldönümü, doğum günü veya ikinize özel bir gün ekleyin; yaklaşınca hatırlatırız.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="day-title">Günün adı</Label>
                <Input
                  id="day-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tanışma yıldönümümüz, doğum günü..."
                  maxLength={80}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="day-date">Tarih</Label>
                <Input
                  id="day-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={new Date(new Date().setFullYear(new Date().getFullYear() + 10)).toISOString().slice(0, 10)}
                />
              </div>
              <div className="space-y-2">
                <Label>Simgesi</Label>
                <div className="grid grid-cols-8 gap-2">
                  {Object.entries(DAY_ICONS).map(([key, cfg]) => {
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setIcon(key)}
                        aria-label={cfg.label}
                        aria-pressed={icon === key}
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all ${
                          icon === key
                            ? `${cfg.className} ring-2 ring-primary scale-105`
                            : "bg-muted hover:bg-muted/70"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="day-note">Not (opsiyonel)</Label>
                <Textarea
                  id="day-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Neden bu gün özel?"
                  maxLength={300}
                  rows={2}
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border p-3.5">
                <div>
                  <Label htmlFor="day-repeat" className="cursor-pointer">
                    Her yıl tekrarla
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Yıldönümleri ve doğum günleri için açık bırakın.
                  </p>
                </div>
                <Switch id="day-repeat" checked={repeats} onCheckedChange={setRepeats} />
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Ekleniyor..." : "Günü Ekle"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {sorted.map((d) => {
            const cfg = DAY_ICONS[d.icon] ?? DAY_ICONS.kalp;
            const Icon = cfg.icon;
            const isToday = d.diff === 0;
            return (
              <motion.div
                key={d.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  className={
                    isToday
                      ? "border-primary bg-gradient-to-r from-primary/10 to-transparent"
                      : d.diff > 0 && d.diff <= 7
                        ? "border-primary/40"
                        : ""
                  }
                >
                  <CardContent className="p-3.5 flex items-center gap-3.5">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${cfg.className}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{d.title}</p>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="text-xs text-muted-foreground">{formatTR(d.next)}</span>
                        {d.repeats && (
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <Repeat className="h-3 w-3" />
                            Her yıl
                          </Badge>
                        )}
                      </div>
                      {d.note && <p className="text-xs text-muted-foreground mt-1 truncate">{d.note}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <Badge
                        variant={isToday ? "default" : "secondary"}
                        className={isToday ? "animate-pulse" : ""}
                      >
                        {countdownLabel(d.diff)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(d.id)}
                        aria-label="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {sorted.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
            <CalendarHeart className="h-7 w-7 text-primary" />
            <p>Henüz özel gün yok. İlk yıldönümünüzü ekleyerek başlayın.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
