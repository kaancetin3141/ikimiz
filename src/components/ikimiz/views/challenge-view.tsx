"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Flame, Loader2, RotateCcw, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { CHALLENGES, CHALLENGE_CATEGORIES } from "@/lib/content/challenges";

type FilterKey = "all" | "mine" | "not";

export function ChallengeView() {
  const { toast } = useToast();
  const { challengeDones, me, partnerName, refreshChallenges } = useIkimizStore();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  useEffect(() => {
    refreshChallenges();
  }, [refreshChallenges]);

  const myId = me?.id ?? "";

  const stats = useMemo(() => {
    // Aynı tabloda program günleri de (pr-) durur, onlar burada sayılmaz
    const list = (challengeDones ?? []).filter((d) => !d.challengeKey.startsWith("pr-"));
    const mineKeys = new Set(list.filter((d) => d.doneById === myId).map((d) => d.challengeKey));
    const partnerKeys = new Set(list.filter((d) => d.doneById !== myId).map((d) => d.challengeKey));
    const bothDoneCount = CHALLENGES.filter(
      (c) => mineKeys.has(c.key) && partnerKeys.has(c.key)
    ).length;
    return { bothDoneCount, myCount: mineKeys.size, partnerCount: partnerKeys.size, mineKeys, partnerKeys };
  }, [challengeDones, myId]);

  const total = CHALLENGES.length;
  const pct = total > 0 ? Math.round((stats.bothDoneCount / total) * 100) : 0;

  const filtered = useMemo(() => {
    return CHALLENGES.filter((c) => {
      const mine = stats.mineKeys.has(c.key);
      if (filter === "mine") return mine;
      if (filter === "not") return !mine;
      return true;
    });
  }, [filter, stats]);

  async function toggleDone(challengeKey: string, done: boolean) {
    setPendingKey(challengeKey);
    try {
      await api("/api/challenges", {
        method: "POST",
        body: JSON.stringify({ challengeKey, done }),
      });
      await refreshChallenges();
      toast({ title: done ? "Harika! Görev tamamlandı" : "Geri alındı" });
    } catch (err) {
      toast({
        title: "İşlem başarısız",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setPendingKey(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Target className="h-6 w-6 text-primary" />
          Çift Görevleri
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Küçük görevler, büyük anılar. Her görevde bir şeyler deneyin.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">İkinizin ortak ilerlemesi</span>
              </div>
              <span className="text-sm font-semibold">
                Tamamlanan: {stats.bothDoneCount}/{total}
              </span>
            </div>
            <Progress value={pct} aria-label="Görev ilerlemesi" />
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-green-600" />
                Sen: {stats.myCount}
              </span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-green-600" />
                {partnerName()}: {stats.partnerCount}
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterKey)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">Tümü</TabsTrigger>
          <TabsTrigger value="mine">Yaptıklarım</TabsTrigger>
          <TabsTrigger value="not">Yapmadıklarım</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
            <Target className="h-7 w-7 text-primary" />
            <p>Bu filtrede görev yok</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {CHALLENGE_CATEGORIES.map((cat, catIndex) => {
            const items = filtered.filter((c) => c.category === cat.key);
            if (items.length === 0) return null;
            return (
              <motion.section
                key={cat.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(catIndex * 0.04, 0.2) }}
                className="space-y-2.5"
                aria-label={cat.label}
              >
                <div>
                  <h2 className="font-semibold">{cat.label}</h2>
                  <p className="text-xs text-muted-foreground">{cat.hint}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((c) => {
                    const mineDone = stats.mineKeys.has(c.key);
                    const partnerDone = stats.partnerKeys.has(c.key);
                    const both = mineDone && partnerDone;
                    const pending = pendingKey === c.key;
                    return (
                      <Card key={c.key} className={both ? "border-primary/50 bg-primary/5" : ""}>
                        <CardContent className="p-4 flex flex-col gap-3 h-full">
                          <div className="space-y-1 flex-1">
                            <p className="font-medium">{c.title}</p>
                            <p className="text-sm text-muted-foreground">{c.desc}</p>
                          </div>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {mineDone ? (
                                <Badge className="bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30 gap-1">
                                  <Check className="h-3 w-3" />
                                  Sen
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  —
                                </Badge>
                              )}
                              {partnerDone ? (
                                <Badge className="bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30 gap-1">
                                  <Check className="h-3 w-3" />
                                  {partnerName()}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  —
                                </Badge>
                              )}
                              {both && (
                                <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 gap-1">
                                  <Trophy className="h-3 w-3" />
                                  İkiniz de tamamladınız!
                                </Badge>
                              )}
                            </div>
                            <Button
                              size="sm"
                              variant={mineDone ? "outline" : "default"}
                              disabled={pending}
                              onClick={() => toggleDone(c.key, !mineDone)}
                              aria-label={mineDone ? "Geri Al" : "Yaptım"}
                            >
                              {pending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : mineDone ? (
                                <RotateCcw className="h-4 w-4" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                              {mineDone ? "Geri Al" : "Yaptım"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      )}
    </div>
  );
}
