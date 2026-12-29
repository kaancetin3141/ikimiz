"use client";

import { useMemo, useState } from "react";
import { BookHeart, CalendarDays, CalendarHeart, ChevronLeft, ChevronRight, Clock, HeartHandshake, Loader2, Plus, Repeat, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { entriesByDay, localKey, monthGrid, type CalendarKind } from "@/lib/calendar";
import { DATE_IDEAS } from "@/lib/content/date-ideas";
import { shiftDay } from "@/lib/day";
import { useIkimizStore } from "@/lib/store";

const KINDS: Record<CalendarKind, { label: string; icon: React.ElementType; dot: string; soft: string }> = {
  ozel: { label: "Özel gün", icon: CalendarHeart, dot: "bg-rose-500", soft: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  bulusma: { label: "Buluşma", icon: HeartHandshake, dot: "bg-violet-500", soft: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  plan: { label: "Plan", icon: Clock, dot: "bg-sky-500", soft: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  date: { label: "Yapılan date", icon: Sparkles, dot: "bg-amber-500", soft: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  ani: { label: "Anı", icon: BookHeart, dot: "bg-emerald-500", soft: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
};
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const IDEA_TITLES = new Map(DATE_IDEAS.map((i) => [i.id, i.title]));

const longDay = (key: string) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });

export function CalendarView() {
  const { toast } = useToast();
  const { events, days, meeting, doneDates, memories, refreshEvents } = useIkimizStore();
  const today = localKey(new Date());
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }));
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(today);
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [weekly, setWeekly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sources = useMemo(
    () => ({
      events: events ?? [],
      days: days ?? [],
      meeting,
      doneDates: doneDates ?? [],
      memories: memories ?? [],
      dateTitle: (id: string) => IDEA_TITLES.get(id) ?? "Birlikte bir date",
    }),
    [events, days, meeting, doneDates, memories]
  );
  const grid = useMemo(() => monthGrid(month.y, month.m), [month]);
  const byDay = useMemo(() => entriesByDay(sources, grid[0], grid[grid.length - 1]), [sources, grid]);
  const dayEntries = useMemo(() => entriesByDay(sources, selected, selected).get(selected) ?? [], [sources, selected]);
  const upcoming = useMemo(() => {
    const map = entriesByDay(sources, shiftDay(today, 1), shiftDay(today, 14));
    return [...map.keys()].sort().flatMap((k) => map.get(k)!.map((e) => ({ day: k, ...e }))).slice(0, 5);
  }, [sources, today]);

  const monthPrefix = `${month.y}-${String(month.m + 1).padStart(2, "0")}`;

  function goMonth(step: number) {
    const d = new Date(month.y, month.m + step, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
  }

  function pick(key: string) {
    setSelected(key);
    setMonth({ y: Number(key.slice(0, 4)), m: Number(key.slice(5, 7)) - 1 });
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      toast({ title: "Başlık en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    if (!day) {
      toast({ title: "Tarih seçmelisin", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await api("/api/calendar", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), dayKey: day, time: time || null, note: note.trim() || null, weekly }),
      });
      await refreshEvents();
      pick(day);
      setOpen(false);
      setTitle("");
      setTime("");
      setNote("");
      setWeekly(false);
      toast({ title: "Takvime eklendi", description: "Partnerin de görüyor." });
    } catch (err) {
      toast({ title: "Eklenemedi", description: err instanceof Error ? err.message : "Tekrar dene.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/calendar?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshEvents();
      toast({ title: "Plan silindi" });
    } catch (err) {
      toast({ title: "Silinemedi", description: err instanceof Error ? err.message : "Tekrar dene.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Takvim
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Planlarınız, özel günleriniz, buluşmanız ve anılarınız tek takvimde.
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            if (o) setDay(selected);
            setOpen(o);
          }}
        >
          <DialogTrigger asChild>
            <Button className="shrink-0" aria-label="Plan ekle">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Plan Ekle</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] overflow-y-auto scroll-thin">
            <DialogHeader>
              <DialogTitle>Yeni Plan</DialogTitle>
              <DialogDescription>Eklediğin planı partnerin de görür ve silebilir.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ev-title">Plan</Label>
                <Input id="ev-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Akşam yemeği, sinema, doktor..." maxLength={80} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="ev-day">Tarih</Label>
                  <Input id="ev-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ev-time">Saat (opsiyonel)</Label>
                  <Input id="ev-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ev-note">Not (opsiyonel)</Label>
                <Input id="ev-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Yer, adres, hatırlatma" maxLength={300} />
              </div>
              <div className="flex items-center justify-between rounded-xl border p-3.5">
                <Label htmlFor="ev-weekly" className="cursor-pointer">Her hafta tekrarla</Label>
                <Switch id="ev-weekly" checked={weekly} onCheckedChange={setWeekly} />
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Ekleniyor..." : "Takvime Ekle"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr] lg:items-start">
        <Card>
          <CardContent className="p-3 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <Button variant="ghost" size="icon" onClick={() => goMonth(-1)} aria-label="Önceki ay">
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <p className="font-display text-lg font-semibold" aria-live="polite">
                {new Date(month.y, month.m, 1).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}
              </p>
              <Button variant="ghost" size="icon" onClick={() => goMonth(1)} aria-label="Sonraki ay">
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} className="pb-1 text-[11px] font-medium text-muted-foreground">{w}</span>
              ))}
              {grid.map((key) => {
                const list = byDay.get(key) ?? [];
                const kinds = [...new Set(list.map((e) => e.kind))];
                const isSelected = key === selected;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pick(key)}
                    aria-pressed={isSelected}
                    aria-current={key === today ? "date" : undefined}
                    aria-label={`${longDay(key)}${list.length ? `, ${list.length} kayıt` : ""}`}
                    className={`flex h-12 sm:h-14 flex-col items-center justify-center gap-1 rounded-xl text-sm transition-colors ${
                      isSelected ? "bg-primary text-primary-foreground font-semibold" : "hover:bg-muted"
                    } ${key === today && !isSelected ? "ring-2 ring-primary/50 font-semibold" : ""} ${
                      key.startsWith(monthPrefix) ? "" : "opacity-40"
                    }`}
                  >
                    {Number(key.slice(8))}
                    <span className="flex h-1.5 gap-0.5">
                      {kinds.slice(0, 4).map((k) => (
                        <span key={k} className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-primary-foreground" : KINDS[k].dot}`} />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
              {Object.entries(KINDS).map(([k, cfg]) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                  {cfg.label}
                </span>
              ))}
              {selected !== today && (
                <Button variant="link" size="sm" className="ml-auto h-auto p-0 text-xs" onClick={() => pick(today)}>
                  Bugüne dön
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <section className="space-y-2.5" aria-label="Seçili gün">
            <h2 className="font-semibold">{longDay(selected)}</h2>
            {dayEntries.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">Bu gün boş. Birlikte bir şey planlayın.</CardContent>
              </Card>
            ) : (
              dayEntries.map((e) => {
                const cfg = KINDS[e.kind];
                const Icon = cfg.icon;
                return (
                  <Card key={e.key}>
                    <CardContent className="flex items-center gap-3 p-3.5">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.soft}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-snug break-words">{e.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                          <span>{e.time ? `${e.time} · ` : ""}{cfg.label}</span>
                          {e.weekly && (
                            <span className="inline-flex items-center gap-1"><Repeat className="h-3 w-3" />Her hafta</span>
                          )}
                        </p>
                        {e.note && <p className="mt-0.5 text-sm text-muted-foreground break-words">{e.note}</p>}
                      </div>
                      {e.eventId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(e.eventId!)}
                          disabled={busyId === e.eventId}
                          aria-label={e.weekly ? "Tekrarlayan planın tümünü sil" : "Planı sil"}
                        >
                          {busyId === e.eventId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </section>

          {upcoming.length > 0 && (
            <section className="space-y-1" aria-label="Yaklaşanlar">
              <h2 className="font-semibold">Önünüzdeki iki hafta</h2>
              {upcoming.map((e) => (
                <button
                  key={`${e.day}-${e.key}`}
                  type="button"
                  onClick={() => pick(e.day)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left text-sm hover:bg-muted"
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${KINDS[e.kind].dot}`} />
                  <span className="min-w-0 flex-1 truncate">{e.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {new Date(`${e.day}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", weekday: "short" })}
                  </span>
                </button>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
