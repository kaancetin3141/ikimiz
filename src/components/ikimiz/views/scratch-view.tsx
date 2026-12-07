"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Heart, Sparkles, Check, RefreshCw, Coins, Clock, Home, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { ScratchSurface } from "@/components/ikimiz/scratch-card";
import { DATE_IDEAS } from "@/lib/content/date-ideas";
import { BUDGET_LABELS, DURATION_LABELS, PLACE_LABELS, type DateIdea, type Place } from "@/lib/content/types";

type Deck = "karisik" | Place;
type Rarity = "normal" | "nadir" | "epik";

const RARITY_META: Record<Rarity, { label: string; className: string; border: string }> = {
  normal: { label: "Normal kart", className: "bg-muted text-muted-foreground", border: "" },
  nadir: {
    label: "Nadir kart",
    className: "bg-violet-500/15 text-violet-500",
    border: "border-violet-500/50 shadow-violet-500/10",
  },
  epik: {
    label: "Epik kart",
    className: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    border: "border-amber-500/60 shadow-lg shadow-amber-500/20",
  },
};

function rarityOf(ideaId: string): Rarity {
  let h = 0;
  for (let i = 0; i < ideaId.length; i++) {
    h = (h * 31 + ideaId.charCodeAt(i)) % 100000;
  }
  if (h % 20 === 0) return "epik";
  if (h % 4 === 0) return "nadir";
  return "normal";
}

function drawIdea(deck: Deck, doneIds: Set<string>): DateIdea {
  let pool = DATE_IDEAS.filter((i) => (deck === "karisik" ? true : i.place === deck));
  const fresh = pool.filter((i) => !doneIds.has(i.id));
  if (fresh.length > 0) pool = fresh;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function ScratchView() {
  const { toast } = useToast();
  const { doneDates, favorites, refreshDates } = useIkimizStore();
  const [deck, setDeck] = useState<Deck>("karisik");
  const [idea, setIdea] = useState<DateIdea | null>(null);
  const [cardKey, setCardKey] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const doneIds = useMemo(() => new Set((doneDates ?? []).map((d) => d.ideaId)), [doneDates]);
  const rarity = idea ? rarityOf(idea.id) : "normal";
  const isFav = idea ? (favorites?.includes(idea.id) ?? false) : false;

  const newCard = useCallback(() => {
    setIdea(drawIdea(deck, doneIds));
    setRevealed(false);
    setProgress(0);
    setCardKey((k) => k + 1);
  }, [deck, doneIds]);

  function handleProgress(p: number) {
    setProgress(p);
    if (p > 0.55 && !revealed) {
      setRevealed(true);
    }
  }

  async function toggleFav() {
    if (!idea) return;
    setBusy(true);
    try {
      const res = await api<{ favorited: boolean }>("/api/dates/favorite", {
        method: "POST",
        body: JSON.stringify({ ideaId: idea.id }),
      });
      await refreshDates();
      if (res.favorited) toast({ title: "Favorilerde!", description: idea.title });
    } catch {
      toast({ title: "İşlem başarısız", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function markDone() {
    if (!idea) return;
    setBusy(true);
    try {
      await api("/api/dates/done", {
        method: "POST",
        body: JSON.stringify({ ideaId: idea.id }),
      });
      await refreshDates();
      toast({ title: "Bir date daha!", description: "Koleksiyonunuz büyüyor." });
    } catch {
      toast({ title: "İşlem başarısız", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Gift className="h-6 w-6 text-primary" />
          Kazı Kazı Date
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Deste seç, kartı kazı, sürpriz date önerini gör. Yaptıkların desteden düşer.
        </p>
      </div>

      {/* Deste seçimi */}
      <div className="flex gap-2 justify-center">
        {(
          [
            { key: "karisik", label: "Karışık Deste", icon: Sparkles },
            { key: "evde", label: "Evde Deste", icon: Home },
            { key: "disarida", label: "Dışarıda Deste", icon: MapPin },
          ] as const
        ).map((d) => {
          const Icon = d.icon;
          return (
            <button
              key={d.key}
              onClick={() => {
                setDeck(d.key);
                setIdea(null);
                setRevealed(false);
                setProgress(0);
              }}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                deck === d.key
                  ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25"
                  : "bg-background hover:bg-muted"
              }`}
              aria-pressed={deck === d.key}
            >
              <Icon className="h-4 w-4" />
              {d.label}
            </button>
          );
        })}
      </div>

      {!idea ? (
        <Card className="border-dashed">
          <CardContent className="py-14 text-center flex flex-col items-center gap-4">
            <motion.div
              animate={{ rotate: [0, -6, 6, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              <Gift className="h-14 w-14 text-primary/70" />
            </motion.div>
            <p className="text-muted-foreground max-w-xs">
              Destende {DATE_IDEAS.filter((i) => (deck === "karisik" ? true : i.place === deck)).length} kart
              var. Çekilmeyi bekleyen sürprizler...
            </p>
            <Button size="lg" onClick={newCard}>
              <Gift className="h-4 w-4" />
              Kart Çek
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center gap-5">
          <div className="w-full max-w-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={cardKey}
                initial={{ opacity: 0, y: 24, rotate: -2, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
              >
                <Card
                  className={`relative overflow-hidden border-2 ${RARITY_META[rarity].border}`}
                >
                  <div className="relative aspect-[4/5]">
                    {/* Kartın içeriği (folyonun altında) */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950/40 dark:to-rose-900/20">
                      <Badge className={`${RARITY_META[rarity].className} mb-3`}>
                        {RARITY_META[rarity].label}
                      </Badge>
                      <h3 className="font-display text-2xl font-bold leading-tight">{idea.title}</h3>
                      <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                        {idea.description}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                        <Badge variant="secondary" className="text-[10px]">
                          <Coins className="h-3 w-3" />
                          {BUDGET_LABELS[idea.budget]}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          <Clock className="h-3 w-3" />
                          {DURATION_LABELS[idea.duration]}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          {PLACE_LABELS[idea.place]}
                        </Badge>
                      </div>
                      <AnimatePresence>
                        {revealed && (
                          <motion.div
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="absolute top-3 right-3 text-rose-500"
                          >
                            <Heart className="h-6 w-6" fill="currentColor" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Folyo katmanı */}
                    <ScratchSurface
                      key={cardKey}
                      resetKey={String(cardKey)}
                      onProgress={handleProgress}
                      disabled={revealed}
                    />
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>

            {/* İlerleme / aksiyonlar */}
            <div className="mt-4">
              {!revealed ? (
                <div className="flex items-center gap-3 text-xs text-muted-foreground justify-center">
                  <div className="h-1.5 w-32 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-200"
                      style={{ width: `${Math.min(100, Math.round(progress * 100 / 0.55))}%` }}
                    />
                  </div>
                  <span>Parmağınla kazı ({Math.min(100, Math.round((progress / 0.55) * 100))}%)</span>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-2 flex-wrap"
                >
                  <Button variant="outline" onClick={toggleFav} disabled={busy}>
                    <Heart className={`h-4 w-4 ${isFav ? "text-primary" : ""}`} fill={isFav ? "currentColor" : "none"} />
                    {isFav ? "Favorilerde" : "Favorile"}
                  </Button>
                  <Button variant="outline" onClick={markDone} disabled={busy}>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Yaptık
                  </Button>
                  <Button onClick={newCard}>
                    <RefreshCw className="h-4 w-4" />
                    Yeni Kart
                  </Button>
                </motion.div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground text-center max-w-sm">
            Kart nadirliği fikre göre değişir: normal, nadir ve efsane epik kartlar destede sizi
            bekliyor.
          </p>
        </div>
      )}
    </div>
  );
}
