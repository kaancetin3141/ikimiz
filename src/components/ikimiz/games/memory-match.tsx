"use client";

// Hafıza Eşleştirme: 24 kart, 12 romantik çift — en az hamlede hepsini eşleştirin

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Heart, MousePointerClick, RotateCcw, Timer, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, ProgressPill } from "./shared";
import { cn } from "@/lib/utils";

// ---------- İçerik ----------

const MEMORY_PAIRS: { art: ArtName; name: string }[] = [
  { art: "kalp", name: "Kalp" },
  { art: "opucuk", name: "Öpücük" },
  { art: "gul", name: "Gül" },
  { art: "cikolata", name: "Çikolata" },
  { art: "hediye", name: "Hediye" },
  { art: "yuzuk", name: "Yüzük" },
  { art: "yuz-uyku", name: "Ay" },
  { art: "yildiz", name: "Yıldız" },
  { art: "ayicik", name: "Ayıcık" },
  { art: "kahve", name: "Kahve" },
  { art: "nota", name: "Şarkı" },
  { art: "kalpler", name: "Kalpler" },
];

const PAIR_COUNT = MEMORY_PAIRS.length;
const MATCH_SETTLE_MS = 450;
const FLIP_BACK_MS = 700;

const CELEBRATION_ART: ArtName[] = ["kalp", "kalpler", "gul", "opucuk", "yildiz", "hediye", "parilti"];

type MemoryCard = { id: number; art: ArtName; name: string; matched: boolean };

// ---------- Yardımcılar ----------

function buildDeck(): MemoryCard[] {
  const deck: MemoryCard[] = [];
  MEMORY_PAIRS.forEach((pair, i) => {
    deck.push({ id: i * 2, art: pair.art, name: pair.name, matched: false });
    deck.push({ id: i * 2 + 1, art: pair.art, name: pair.name, matched: false });
  });
  // Fisher-Yates karıştırma
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function ratingFor(moves: number): string {
  if (moves <= 18) return "Efsane hafıza! Aşk hormonlarınız ritminde";
  if (moves <= 26) return "Harika takımsınız";
  if (moves <= 34) return "İyi iş!";
  return "Biraz daha oynayalım :)";
}

// ---------- Oyun ----------

export function MemoryMatchGame({ onBack }: { onBack: () => void }) {
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const compareTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const matchedPairs = Math.floor(cards.filter((c) => c.matched).length / 2);
  const won = cards.length > 0 && cards.every((c) => c.matched);

  // Süre sayacı: ilk çevirişte başlar, kazanınca durur
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (won) setRunning(false);
  }, [won]);

  // Bileşen kaldırılırken bekleyen karşılaştırma zamanlayıcısını temizle
  useEffect(() => {
    return () => {
      if (compareTimer.current) clearTimeout(compareTimer.current);
    };
  }, []);

  function newGame() {
    if (compareTimer.current) clearTimeout(compareTimer.current);
    setCards(buildDeck());
    setFlipped([]);
    setLocked(false);
    setMoves(0);
    setSeconds(0);
    setRunning(false);
  }

  function flipCard(id: number) {
    if (locked) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.matched || flipped.includes(id)) return;
    if (!running) setRunning(true);

    const next = [...flipped, id];
    setFlipped(next);
    if (next.length < 2) return;

    // İkinci kart çevrildi: hamleyi yaz, karşılaştırmayı kilitle
    setMoves((m) => m + 1);
    setLocked(true);
    const a = cards.find((c) => c.id === next[0]);
    const b = cards.find((c) => c.id === next[1]);
    if (a && b && a.art === b.art) {
      compareTimer.current = setTimeout(() => {
        setCards((cs) => cs.map((c) => (next.includes(c.id) ? { ...c, matched: true } : c)));
        setFlipped([]);
        setLocked(false);
      }, MATCH_SETTLE_MS);
    } else {
      compareTimer.current = setTimeout(() => {
        setFlipped([]);
        setLocked(false);
      }, FLIP_BACK_MS);
    }
  }

  // Kazanma kutlaması için uçuşan kalpler (yalnızca client'ta üretilir)
  const celebration = useMemo(() => {
    if (!won) return [];
    return Array.from({ length: 16 }, (_, i) => ({
      art: CELEBRATION_ART[i % CELEBRATION_ART.length],
      left: 6 + Math.random() * 88,
      delay: Math.random() * 2.2,
      duration: 2.6 + Math.random() * 2.2,
      size: 14 + Math.random() * 16,
      drift: (Math.random() - 0.5) * 70,
    }));
  }, [won]);

  return (
    <GameShell
      title="Hafıza Eşleştirme"
      desc="24 kart, 12 romantik çift — en az hamlede hepsini eşleştirin."
      onBack={onBack}
    >
      {cards.length === 0 && (
        <Card>
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <Brain className="h-8 w-8 mx-auto text-primary" />
            <p className="text-sm text-muted-foreground">
              Kartları sırayla çevirin; eşleşen çiftler açık kalır. Tüm çiftleri en az hamlede bulun!
            </p>
            <Button size="lg" onClick={newGame}>
              Oyunu Başlat
            </Button>
          </CardContent>
        </Card>
      )}

      {cards.length > 0 && !won && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ProgressPill current={matchedPairs} total={PAIR_COUNT} />
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <MousePointerClick className="h-3 w-3" />
                {moves} hamle
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Timer className="h-3 w-3" />
                {formatTime(seconds)}
              </Badge>
            </div>
          </div>

          <div className="grid max-w-xl mx-auto grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3">
            {cards.map((card) => {
              const faceUp = card.matched || flipped.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => flipCard(card.id)}
                  disabled={card.matched || locked}
                  aria-label={faceUp ? `${card.name} kartı` : "Kapalı kart"}
                  className="relative aspect-square w-full rounded-xl [perspective:800px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <motion.div
                    className="relative h-full w-full [transform-style:preserve-3d]"
                    animate={{ rotateY: faceUp ? 180 : 0, scale: card.matched ? 1.08 : 1 }}
                    transition={{
                      rotateY: { duration: 0.45, ease: "easeInOut" },
                      scale: { type: "spring", stiffness: 320, damping: 14 },
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-rose-600 to-rose-700 shadow-sm [backface-visibility:hidden]">
                      <Heart className="h-1/3 w-1/3 fill-white/85 text-white/85" />
                    </div>
                    <div
                      className={cn(
                        "absolute inset-0 flex items-center justify-center rounded-xl border bg-card text-2xl sm:text-3xl [backface-visibility:hidden] [transform:rotateY(180deg)]",
                        card.matched ? "border-emerald-600/50 ring-2 ring-emerald-600/40" : "border-border"
                      )}
                    >
                      <Art name={card.art} />
                    </div>
                  </motion.div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <Button variant="ghost" size="sm" onClick={newGame}>
              <RotateCcw className="h-4 w-4" />
              Yeni Oyun
            </Button>
          </div>
        </>
      )}

      {won && (
        <Card className="relative overflow-hidden border-primary/50 bg-gradient-to-br from-primary/10 via-transparent to-rose-500/10">
          <CardContent className="p-8 sm:p-10 text-center space-y-3">
            {celebration.map((h, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="pointer-events-none absolute bottom-[-16px] leading-none"
                style={{ left: `${h.left}%`, fontSize: h.size }}
                initial={{ y: 24, x: 0, opacity: 0 }}
                animate={{ y: -320, x: h.drift, opacity: [0, 1, 1, 0] }}
                transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: "easeOut" }}
              >
                <Art name={h.art} />
              </motion.span>
            ))}

            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
            >
              <Trophy className="h-10 w-10 mx-auto text-primary" />
            </motion.div>
            <p className="font-display text-2xl sm:text-3xl font-bold">Tüm çiftler eşleşti!</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Timer className="h-3 w-3" />
                Süre: {formatTime(seconds)}
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <MousePointerClick className="h-3 w-3" />
                {moves} hamle
              </Badge>
            </div>
            <p className="text-sm font-medium text-primary">{ratingFor(moves)}</p>
            <Button className="mt-1" onClick={newGame}>
              <RotateCcw className="h-4 w-4" />
              Yeni Oyun
            </Button>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}
