"use client";

// O mu Bu mu?: 16 seçenekli turnuva — 16 → 8 → 4 → 2 → Şampiyon

import { Art } from "@/components/ikimiz/art/art";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, RotateCcw, Swords, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell } from "./shared";
import { OMU_CATEGORIES } from "@/lib/content/games-extra";

const CHAMPIONS_KEY = "ikimiz-omu-champions";

// ---------- Şampiyon hafızası (localStorage) ----------

let championsCache: Record<string, string> | null = null;
const championsListeners = new Set<() => void>();

function loadChampions(): Record<string, string> {
  if (championsCache === null) {
    if (typeof window === "undefined") {
      championsCache = {};
    } else {
      try {
        championsCache = JSON.parse(localStorage.getItem(CHAMPIONS_KEY) ?? "{}");
      } catch {
        championsCache = {};
      }
    }
  }
  return championsCache ?? {};
}

function saveChampionKV(catId: string, champion: string) {
  const next = { ...loadChampions(), [catId]: champion };
  championsCache = next;
  try {
    localStorage.setItem(CHAMPIONS_KEY, JSON.stringify(next));
  } catch {
    // localStorage kısıtlıysa yalnızca bellekte tut
  }
  championsListeners.forEach((l) => l());
}

function subscribeChampions(cb: () => void) {
  championsListeners.add(cb);
  return () => {
    championsListeners.delete(cb);
  };
}

const serverChampions: Record<string, string> = {};

const ROUND_LABELS: Record<number, string> = {
  16: "İlk Tur",
  8: "Çeyrek Final",
  4: "Yarı Final",
  2: "Final",
};

export function OmuGame({ onBack }: { onBack: () => void }) {
  const [catId, setCatId] = useState<string | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [roundItems, setRoundItems] = useState<string[]>([]);
  const [winners, setWinners] = useState<string[]>([]);
  const [matchIdx, setMatchIdx] = useState(0);
  const [champion, setChampion] = useState<string | null>(null);
  const champions = useSyncExternalStore(subscribeChampions, loadChampions, () => serverChampions);

  const cat = OMU_CATEGORIES.find((c) => c.id === catId);

  function pickCategory(id: string) {
    const c = OMU_CATEGORIES.find((x) => x.id === id);
    if (!c) return;
    const shuffled = [...c.items].sort(() => Math.random() - 0.5);
    setCatId(id);
    setItems(shuffled);
    setRoundItems(shuffled);
    setWinners([]);
    setMatchIdx(0);
    setChampion(null);
  }

  function choose(winner: string) {
    const nextWinners = [...winners, winner];
    const nextIdx = matchIdx + 2;
    if (nextIdx < roundItems.length) {
      setWinners(nextWinners);
      setMatchIdx(nextIdx);
      return;
    }
    // Tur bitti
    if (nextWinners.length === 1) {
      // Şampiyon
      setChampion(nextWinners[0]);
      if (catId) {
        saveChampionKV(catId, nextWinners[0]);
      }
      return;
    }
    setRoundItems(nextWinners);
    setWinners([]);
    setMatchIdx(0);
  }

  if (!cat) {
    return (
      <GameShell
        title="O mu Bu mu?"
        desc="16 seçenek, tek şampiyon. İkiniz de tartışarak elenleri seçin — sondaki tartışma garantili!"
        onBack={onBack}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {OMU_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => pickCategory(c.id)}
              className="rounded-2xl border bg-card p-4 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
            >
              <div className="text-3xl"><Art name={c.art} /></div>
              <p className="mt-1.5 text-sm font-semibold">{c.title}</p>
              {champions[c.id] && (
                <p className="text-[10px] text-primary mt-1 truncate">
                  <Art name="tac" /> {champions[c.id]}
                </p>
              )}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center">
          <Art name="tac" /> işareti o kategoride en son seçtiğiniz şampiyonu gösterir.
        </p>
      </GameShell>
    );
  }

  if (champion) {
    return (
      <GameShell title={`O mu Bu mu? · ${cat.title}`} onBack={() => setCatId(null)}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="border-primary/50 bg-gradient-to-br from-primary/15 to-transparent">
            <CardContent className="p-10 text-center space-y-4">
              <motion.div
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.5 }}
              >
                <Crown className="h-12 w-12 mx-auto text-primary" />
              </motion.div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Şampiyon</p>
              <p className="font-display text-4xl font-bold">{champion}</p>
              <p className="text-sm text-muted-foreground">
                <Art name={cat.art} /> {cat.title} kategorisinin tartışmasız kazananı
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Button variant="outline" onClick={() => pickCategory(cat.id)}>
                  <RotateCcw className="h-4 w-4" />
                  Aynı Kategori
                </Button>
                <Button onClick={() => setCatId(null)}>Başka Kategori</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </GameShell>
    );
  }

  const roundSize = roundItems.length;
  const matchA = roundItems[matchIdx];
  const matchB = roundItems[matchIdx + 1];
  const matchesInRound = roundSize / 2;
  const currentMatch = Math.floor(matchIdx / 2) + 1;

  return (
    <GameShell title={`O mu Bu mu? · ${cat.title}`} onBack={() => setCatId(null)}>
      <div className="flex items-center justify-between">
        <Badge variant="secondary">
          <Swords className="h-3 w-3 mr-1" />
          {ROUND_LABELS[roundSize] ?? "Turnuva"} · Maç {currentMatch}/{matchesInRound}
        </Badge>
        <Badge variant="outline">
          <Trophy className="h-3 w-3 mr-1" />
          16 → 8 → 4 → 2
        </Badge>
      </div>

      <AnimatePresence mode="wait">
        {matchA && matchB && (
          <motion.div
            key={`${matchA}-${matchB}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <button
              onClick={() => choose(matchA)}
              className="rounded-2xl border-2 p-8 text-center font-display text-lg sm:text-xl font-semibold leading-relaxed transition-all hover:border-primary/50 hover:bg-muted hover:-translate-y-0.5"
            >
              {matchA}
            </button>
            <button
              onClick={() => choose(matchB)}
              className="rounded-2xl border-2 p-8 text-center font-display text-lg sm:text-xl font-semibold leading-relaxed transition-all hover:border-primary/50 hover:bg-muted hover:-translate-y-0.5"
            >
              {matchB}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-xs text-muted-foreground">
        Hangisi ikinize göre daha iyi? Berabere kalırsanız tartışın, kazananı birlikte belirleyin!
      </p>
    </GameShell>
  );
}
