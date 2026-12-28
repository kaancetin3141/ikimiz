"use client";

// Tier List İkilisi: Bir kategorideki maddeleri ikiniz ayrı ayrı S-A-B-C-D
// katmanlarına yerleştirin; uyum yüzdesi ve katman farkları gösterilir.

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { TIER_CATEGORIES } from "@/lib/content/games-more";

type Phase = "pick" | "me" | "pass" | "partner" | "reveal" | "done";

const TIERS = ["S", "A", "B", "C", "D"] as const;
const TIER_STYLES: Record<(typeof TIERS)[number], string> = {
  S: "bg-amber-400/20 text-amber-600 dark:text-amber-400 border-amber-400/50",
  A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40",
  B: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/40",
  C: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/40",
  D: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/40",
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TierListGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [phase, setPhase] = useState<Phase>("pick");
  const [items, setItems] = useState<string[]>([]);
  const [catTitle, setCatTitle] = useState("");
  const [catArt, setCatArt] = useState<ArtName>("yildiz");
  const [idx, setIdx] = useState(0);
  const [mine, setMine] = useState<Record<string, string>>({});
  const [theirs, setTheirs] = useState<Record<string, string>>({});

  function pick(id: string) {
    const cat = TIER_CATEGORIES.find((c) => c.id === id);
    if (!cat) return;
    setCatTitle(cat.title);
    setCatArt(cat.art);
    setItems(shuffle(cat.items));
    setIdx(0);
    setMine({});
    setTheirs({});
    setPhase("me");
  }

  function assign(which: "mine" | "theirs", tier: string) {
    const item = items[idx];
    if (!item) return;
    if (which === "mine") {
      setMine((m) => ({ ...m, [item]: tier }));
      setPhase("pass");
    } else {
      setTheirs((t) => ({ ...t, [item]: tier }));
      if (idx + 1 >= items.length) {
        setPhase("done");
      } else {
        setIdx(idx + 1);
        setPhase("me");
      }
    }
  }

  function reset() {
    setPhase("pick");
  }

  const agreeCount = items.filter((i) => mine[i] && mine[i] === theirs[i]).length;
  const agreement = items.length > 0 ? Math.round((agreeCount / items.length) * 100) : 0;

  if (phase === "pick") {
    return (
      <GameShell title="Tier List İkilisi" desc="Maddeleri S'den D'ye sıralayın; uyumunuzun kaç olduğunu görün." onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {TIER_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => pick(c.id)}
              className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="text-3xl shrink-0"><Art name={c.art} /></div>
              <div className="min-w-0">
                <h3 className="font-semibold">{c.title}</h3>
                <Badge variant="secondary" className="mt-2">{c.items.length} madde</Badge>
              </div>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  const item = items[idx];

  return (
    <GameShell title={`Tier List · ${catTitle}`} onBack={reset}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-6 sm:p-8 text-center space-y-4">
            <Sparkles className="h-8 w-8 mx-auto text-primary" />
            <p className="font-display text-4xl font-bold">{agreement}%</p>
            <p className="text-sm text-muted-foreground">uyumunuz — {agreeCount}/{items.length} maddede aynı katmandasınız</p>
            <div className="text-left space-y-2 max-h-72 overflow-y-auto scroll-smooth pt-2">
              {items.map((i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
                  <span className="font-medium">{i}</span>
                  <span className="flex gap-1.5">
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-bold ${TIER_STYLES[(mine[i] ?? "D") as (typeof TIERS)[number]]}`}>
                      {me?.name?.charAt(0)}: {mine[i]}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-bold ${TIER_STYLES[(theirs[i] ?? "D") as (typeof TIERS)[number]]}`}>
                      {partnerName().charAt(0)}: {theirs[i]}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <Button onClick={reset} className="mt-2">Başka Kategori</Button>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} hint="Katman seçimlerini göstermeden geç..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={items.length} />
            <Badge variant="outline">
              {phase === "me" ? `Sıra: ${me?.name}` : `Sıra: ${partnerName()}`}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-8 sm:p-10 text-center min-h-24 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground"><Art name={catArt} /> Bu maddeyi hangi katmana koyarsın?</p>
              <motion.p
                key={item}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-2xl font-bold"
              >
                {item}
              </motion.p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-5 gap-2">
            {TIERS.map((t) => (
              <button
                key={t}
                onClick={() => assign(phase === "me" ? "mine" : "theirs", t)}
                className={`rounded-xl border py-4 text-center font-display text-2xl font-bold hover:scale-105 transition-transform ${TIER_STYLES[t]}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </GameShell>
  );
}
