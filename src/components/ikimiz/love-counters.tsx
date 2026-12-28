"use client";

import { Art } from "@/components/ikimiz/art/art";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { COUNTER_KINDS, counterByKind } from "@/lib/content/location";

// Sevgi sayaçları: öpücük, sarılma ve özlem — ikinizin ortak günü sayan minik kutular
export function LoveCounters() {
  const { toast } = useToast();
  const { counters, refreshCounters } = useIkimizStore();

  useEffect(() => {
    refreshCounters();
  }, [refreshCounters]);

  const todayTotal = useMemo(
    () => counters?.items.reduce((sum, i) => sum + i.count, 0) ?? 0,
    [counters]
  );

  async function increment(kind: string) {
    // Optimistik artış
    useIkimizStore.setState((s) =>
      s.counters
        ? {
            counters: {
              ...s.counters,
              items: s.counters.items.map((i) =>
                i.kind === kind ? { ...i, count: i.count + 1 } : i
              ),
              totals: s.counters.totals.map((t) =>
                t.kind === kind ? { ...t, total: t.total + 1 } : t
              ),
            },
          }
        : s
    );
    try {
      await api("/api/counters", {
        method: "POST",
        body: JSON.stringify({ kind }),
      });
      refreshCounters();
      toast({ title: counterByKind(kind)?.pressed ?? "Gönderildi!" });
    } catch {
      refreshCounters();
      toast({ title: "Gönderilemedi", variant: "destructive" });
    }
  }

  return (
    <Card className="border-primary/20">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Sevgi Sayaçları</h2>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Flame className="h-3.5 w-3.5 text-primary" />
            bugün {todayTotal}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {COUNTER_KINDS.map((c, i) => {
            const today = counters?.items.find((it) => it.kind === c.kind)?.count ?? 0;
            const total = counters?.totals.find((t) => t.kind === c.kind)?.total ?? 0;
            return (
              <motion.button
                key={c.kind}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => increment(c.kind)}
                className="flex min-h-[44px] flex-col items-center justify-center gap-1.5 rounded-2xl border bg-gradient-to-b from-muted/40 to-transparent px-3 py-4 transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <span className="text-3xl leading-none" aria-hidden="true">
                  <Art name={c.art} />
                </span>
                <span className="font-display text-2xl font-bold leading-none">{today}</span>
                <span className="text-[11px] font-medium text-muted-foreground">{c.label}</span>
                <span className="text-[10px] text-muted-foreground/70">toplam {total}</span>
              </motion.button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          Dokun ve gönder — partnerin ekranında da sayı büyür.
        </p>
      </CardContent>
    </Card>
  );
}
