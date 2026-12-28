"use client";

import { Art } from "@/components/ikimiz/art/art";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  Heart,
  Loader2,
  MessageCircleHeart,
  RefreshCw,
  Smile,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { LoveCounters } from "@/components/ikimiz/love-counters";
import { MOODS, moodByKey } from "@/lib/content/daily";
import { formatTRShort } from "@/lib/dates";

// Seri istatistiği: dashboard istatistik kartlarıyla aynı dil
function StreakStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center text-center gap-1 px-2 sm:px-3">
      <Flame className="h-4.5 w-4.5 text-primary" />
      <span className="text-xl font-bold leading-none">
        {value}
        <span className="ml-1 text-[11px] font-medium text-muted-foreground">gün</span>
      </span>
      <span className="text-[11px] text-muted-foreground leading-tight truncate max-w-full">
        {label}
      </span>
    </div>
  );
}

// 7 günlük ruh hali şeridinde tek satır
function MoodRow({ label, values }: { label: string; values: (string | null)[] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-12 shrink-0 text-[11px] font-medium text-muted-foreground truncate">
        {label}
      </span>
      <div className="grid flex-1 grid-cols-7 gap-1">
        {values.map((v, i) => {
          const mood = v ? moodByKey(v) : undefined;
          return (
            <div key={`${label}-${i}`} className="flex h-9 items-center justify-center rounded-lg bg-muted/40">
              {mood ? (
                <span className="text-lg leading-none" title={mood.label}>
                  <Art name={mood.art} />
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">–</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DailyView() {
  const { toast } = useToast();
  const { daily, moods, me, partnerName, refreshDaily, refreshMoods } = useIkimizStore();
  const [answer, setAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [moodNote, setMoodNote] = useState("");
  const [postingMood, setPostingMood] = useState(false);
  const [moodNoteSynced, setMoodNoteSynced] = useState(false);

  useEffect(() => {
    refreshDaily();
    refreshMoods();
  }, [refreshDaily, refreshMoods]);

  const myMood = moods?.today.find((t) => t.userId === me?.id) ?? null;
  const partnerMood = moods?.today.find((t) => t.userId !== me?.id) ?? null;

  // Daha önce not yazıldıysa bir kez forma yükle
  useEffect(() => {
    if (!moodNoteSynced && myMood) {
      setMoodNote(myMood.note ?? "");
      setMoodNoteSynced(true);
    }
  }, [myMood, moodNoteSynced]);

  // Geçmiş sorular: bugün hariç, en yeni en üstte
  const pastQuestions = useMemo(() => {
    if (!daily) return [];
    return [...daily.history].filter((h) => h.dayKey !== daily.dayKey).reverse();
  }, [daily]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([refreshDaily(), refreshMoods()]);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSaveAnswer() {
    const trimmed = answer.trim();
    if (!trimmed) {
      toast({ title: "Cevap boş olamaz", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await api("/api/daily", {
        method: "POST",
        body: JSON.stringify({ answer: trimmed }),
      });
      await refreshDaily();
      toast({ title: "Kaydedildi! Partneri bekle", description: "İkiniz cevaplayınca cevaplar açılacak." });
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

  async function handleMood(mood: string) {
    setPostingMood(true);
    try {
      await api("/api/mood", {
        method: "POST",
        body: JSON.stringify({ mood, note: moodNote.trim() || null }),
      });
      await refreshMoods();
      toast({ title: "Ruh halin paylaşıldı" });
    } catch (err) {
      toast({
        title: "Paylaşılamadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setPostingMood(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Başlık */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <MessageCircleHeart className="h-6 w-6 text-primary" />
            Günlük
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Günün sorusunu cevapla, ruh halini paylaş — seriyi bozmadan.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={refreshing}
          aria-label="Yenile"
          className="shrink-0 mt-1"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Seriler */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className={daily ? "" : "animate-pulse"}>
          <CardContent className="p-4 grid grid-cols-3 divide-x divide-border/60">
            <StreakStat label="Senin serin" value={daily?.myStreak ?? 0} />
            <StreakStat label={`${partnerName()} serisi`} value={daily?.partnerStreak ?? 0} />
            <StreakStat label="İkimizin en iyisi" value={daily?.bestStreak ?? 0} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Günün sorusu */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
        {daily === null ? (
          <Card className="border-dashed">
            <CardContent className="p-8 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-sm">Yükleniyor...</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-primary/30">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-lg font-semibold leading-snug">{daily.question}</p>
                <Badge variant="secondary" className="shrink-0 mt-0.5">
                  Bugün
                </Badge>
              </div>

              {!daily.myAnswer ? (
                <div className="space-y-3">
                  <Textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Cevabını yaz..."
                    maxLength={300}
                    rows={3}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">{answer.trim().length}/300</span>
                    <Button onClick={handleSaveAnswer} disabled={saving || answer.trim().length === 0}>
                      {saving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MessageCircleHeart className="h-4 w-4" />
                      )}
                      {saving ? "Kaydediliyor..." : "Cevabı Kaydet"}
                    </Button>
                  </div>
                </div>
              ) : !daily.bothDone ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-secondary/60 p-3.5">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Sen</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{daily.myAnswer}</p>
                  </div>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Partnerin cevabı bekleniyor...
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border border-primary/20 bg-primary/10 p-3.5"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-primary mb-1.5">
                      <Heart className="h-3.5 w-3.5" fill="currentColor" />
                      Sen
                    </p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{daily.myAnswer}</p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.12 }}
                    className="rounded-xl bg-secondary/60 p-3.5"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-1.5">
                      <Heart className="h-3.5 w-3.5" fill="currentColor" />
                      {partnerName()}
                    </p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{daily.partnerAnswer}</p>
                  </motion.div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Ruh hali */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.1 }}>
        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Smile className="h-5 w-5 text-primary" />
                Ruh Hali
              </h2>
              {myMood ? (
                <Badge variant="outline" className="gap-1 max-w-[60%] truncate">
                  <span aria-hidden="true"><Art name={moodByKey(myMood.mood)?.art} /></span>
                  <span className="truncate">{moodByKey(myMood.mood)?.label ?? myMood.mood}</span>
                </Badge>
              ) : null}
            </div>

            {moods === null ? (
              <p className="text-sm text-muted-foreground animate-pulse">Yükleniyor...</p>
            ) : (
              <>
                <Input
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  placeholder="Bugün nasılsın? (not ekleyebilirsin)"
                  maxLength={100}
                />
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {MOODS.map((m) => {
                    const selected = myMood?.mood === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => handleMood(m.key)}
                        disabled={postingMood}
                        aria-pressed={selected}
                        className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border p-3 transition-all disabled:opacity-60 ${
                          selected
                            ? `ring-2 ring-primary ${m.className}`
                            : "hover:border-primary/40 hover:bg-muted/50"
                        }`}
                      >
                        <span className="text-xl leading-none" aria-hidden="true">
                          <Art name={m.art} />
                        </span>
                        <span className="text-[11px] font-medium leading-tight">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
                {postingMood && (
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Paylaşılıyor...
                  </p>
                )}

                <div className="border-t border-border/60 pt-4 space-y-2.5">
                  <p className="text-sm font-medium">{partnerName()} bugün nasıl?</p>
                  {partnerMood ? (
                    <div className="flex items-center gap-3.5 rounded-xl bg-secondary/60 p-3.5">
                      <span className="text-3xl leading-none" aria-hidden="true">
                        <Art name={moodByKey(partnerMood.mood)?.art ?? "yuz-duz"} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          {moodByKey(partnerMood.mood)?.label ?? partnerMood.mood}
                        </p>
                        {partnerMood.note ? (
                          <p className="text-xs text-muted-foreground mt-0.5">{partnerMood.note}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed p-3.5">
                      <p className="text-sm text-muted-foreground">Henüz paylaşmadı.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Sevgi sayaçları */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.12 }}>
        <LoveCounters />
      </motion.div>

      {/* 7 günlük ruh hali şeridi */}
      {moods && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.15 }}>
          <Card>
            <CardContent className="p-4 space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Son 7 günün ruh halleri</p>
              <div className="overflow-x-auto scroll-thin">
                <div className="min-w-[320px] space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0" aria-hidden="true" />
                    <div className="grid flex-1 grid-cols-7 gap-1">
                      {moods.history.map((h, i) => (
                        <span
                          key={h.dayKey}
                          className={`text-center text-[10px] leading-tight ${
                            i === moods.history.length - 1
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {formatTRShort(new Date(`${h.dayKey}T12:00:00`))}
                        </span>
                      ))}
                    </div>
                  </div>
                  <MoodRow label="Sen" values={moods.history.map((h) => h.me)} />
                  <MoodRow label={partnerName()} values={moods.history.map((h) => h.partner)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Geçmiş sorular */}
      {daily && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          className="space-y-3"
        >
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-primary" />
            Geçmiş Sorular
          </h2>
          {pastQuestions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                Henüz geçmiş soru yok. Cevapladıkça burada birikir.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {pastQuestions.map((h) => {
                const revealed = Boolean(h.myAnswer) && Boolean(h.partnerAnswer);
                return (
                  <Card key={h.dayKey}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-snug">{h.question}</p>
                        <Badge variant="outline" className="shrink-0 text-[10px]">
                          {formatTRShort(new Date(`${h.dayKey}T12:00:00`))}
                        </Badge>
                      </div>
                      {revealed ? (
                        <div className="space-y-1.5">
                          <p className="border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Sen:</span> {h.myAnswer}
                          </p>
                          <p className="border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">{partnerName()}:</span> {h.partnerAnswer}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">Cevaplar henüz açılmadı</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </motion.section>
      )}
    </div>
  );
}
