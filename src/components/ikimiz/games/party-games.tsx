"use client";

// Parti oyunları: Yasaklı Kelime, Sessiz Sinema, Şişe Çevirme

import { Art } from "@/components/ikimiz/art/art";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleHelp, Dices, Pause, Play, RotateCcw, Sparkles, Timer, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { TABOO_CARDS, CHARADES_ITEMS } from "@/lib/content/games-extra";
import { TRUTH_DARE_ITEMS } from "@/lib/content/games";
import {
  CHARADES_CATEGORY_LABELS,
  type CharadesCategory,
  type CharadesItem,
  type TabooCard,
} from "@/lib/content/types";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Basit geri sayım: aktifken saniyede bir azalır, 0'da onEnd tetiklenir */
function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const leftRef = useRef(seconds);
  const endRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 1);
      setLeft(leftRef.current);
      if (leftRef.current <= 0) {
        clearInterval(t);
        setRunning(false);
        endRef.current?.();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  function start() {
    if (leftRef.current <= 0) leftRef.current = seconds;
    setRunning(true);
  }
  function pause() {
    setRunning(false);
  }
  function reset(s?: number) {
    setRunning(false);
    leftRef.current = s ?? seconds;
    setLeft(leftRef.current);
  }

  return { left, running, start, pause, reset, setEndCallback: (fn: () => void) => (endRef.current = fn) };
}

// ---------- Yasaklı Kelime ----------

export function YasakliKelimeGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [deck, setDeck] = useState<TabooCard[]>(() => shuffle(TABOO_CARDS));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"prep" | "play" | "end">("prep");
  const [speaker, setSpeaker] = useState<"me" | "partner">("me");
  const [score, setScore] = useState({ ok: 0, pas: 0, yasak: 0 });
  const timer = useCountdown(60);
  const card = deck[idx];

  const speakerName = speaker === "me" ? me?.name ?? "Sen" : partnerName();
  const guesserName = speaker === "me" ? partnerName() : me?.name ?? "Sen";

  function startRound() {
    setScore({ ok: 0, pas: 0, yasak: 0 });
    setDeck(shuffle(TABOO_CARDS));
    setIdx(0);
    setPhase("play");
    timer.reset(60);
    timer.setEndCallback(() => setPhase("end"));
    timer.start();
  }

  function move(s: "ok" | "pas" | "yasak") {
    setScore((prev) => ({ ...prev, [s]: prev[s] + 1 }));
    if (idx + 1 >= deck.length) {
      timer.pause();
      setPhase("end");
    } else {
      setIdx(idx + 1);
    }
  }

  if (!card) return null;

  return (
    <GameShell title="Yasaklı Kelime" desc="Yasak kelimeleri söylemeden karttaki kelimeyi anlat; partnerin tahmin etsin." onBack={onBack}>
      {phase === "prep" && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Roller</p>
            <div className="flex justify-center gap-3 text-sm">
              <span className="rounded-full bg-primary/10 text-primary px-4 py-1.5 font-semibold">
                Anlatan: {speakerName}
              </span>
              <span className="rounded-full bg-muted px-4 py-1.5">Tahminci: {guesserName}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              60 saniyede kaç kart anlatabilirsin? Doğru +1, Pas 0, Yasak kelime söylersen -1.
            </p>
            <Button size="lg" onClick={startRound}>
              <Play className="h-4 w-4" />
              Turu Başlat
            </Button>
          </CardContent>
        </Card>
      )}

      {phase === "play" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant={timer.left <= 10 ? "destructive" : "secondary"} className="font-mono text-sm">
              <Timer className="size-3.5" aria-hidden /> {timer.left}s
            </Badge>
            <div className="flex gap-2 text-xs">
              <span className="rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 px-2.5 py-1">
                Doğru {score.ok}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1">Pas {score.pas}</span>
              <span className="rounded-full bg-rose-600/10 text-rose-700 dark:text-rose-400 px-2.5 py-1">
                Yasak {score.yasak}
              </span>
            </div>
          </div>

          <Card>
            <CardContent className="p-6 sm:p-8 text-center space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-4"
                >
                  <p className="font-display text-3xl sm:text-4xl font-bold text-primary">{card.word}</p>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Yasak Kelimeler</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {card.forbidden.map((f) => (
                        <span
                          key={f}
                          className="rounded-lg border border-rose-600/30 bg-rose-600/10 text-rose-700 dark:text-rose-400 px-3 py-1 text-sm line-through decoration-rose-600/50"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-2">
            <Button className="h-16 flex-col gap-0.5" onClick={() => move("ok")}>
              <Check className="h-4 w-4" />
              <span className="text-xs font-semibold">Doğru</span>
            </Button>
            <Button variant="outline" className="h-16 flex-col gap-0.5" onClick={() => move("pas")}>
              <Pause className="h-4 w-4" />
              <span className="text-xs font-semibold">Pas</span>
            </Button>
            <Button
              variant="outline"
              className="h-16 flex-col gap-0.5 border-rose-600/40 text-rose-700 dark:text-rose-400 hover:bg-rose-500/10"
              onClick={() => move("yasak")}
            >
              <VolumeX className="h-4 w-4" />
              <span className="text-xs font-semibold">Yasak!</span>
            </Button>
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" size="sm" onClick={() => timer.running ? timer.pause() : timer.start()}>
              {timer.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timer.running ? "Durdur" : "Devam"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { timer.reset(60); timer.setEndCallback(() => setPhase("end")); }}>
              <RotateCcw className="h-4 w-4" />
              Süreyi Sıfırla
            </Button>
          </div>
        </div>
      )}

      {phase === "end" && (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-4xl"><Art name="konusma" /></p>
            <p className="font-display text-3xl font-bold">
              {score.ok}
              <span className="text-lg text-muted-foreground"> doğru</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Pas: {score.pas} · Yasak: {score.yasak} · Anlatan: {speakerName}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() => {
                  setSpeaker((s) => (s === "me" ? "partner" : "me"));
                  setPhase("prep");
                }}
              >
                Rolleri Değiştir
              </Button>
              <Button onClick={() => setPhase("prep")}>
                Yeni Tur (Aynı Roller)
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}

// ---------- Sessiz Sinema ----------

export function SessizSinemaGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [category, setCategory] = useState<CharadesCategory | null>(null);
  const [deck, setDeck] = useState<CharadesItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"prep" | "reveal" | "play" | "end">("prep");
  const [actor, setActor] = useState<"me" | "partner">("me");
  const [score, setScore] = useState({ ok: 0, pas: 0 });
  const timer = useCountdown(60);

  const actorName = actor === "me" ? me?.name ?? "Sen" : partnerName();

  function pickCategory(cat: CharadesCategory) {
    setCategory(cat);
    setDeck(shuffle(CHARADES_ITEMS.filter((i) => i.category === cat)));
    setIdx(0);
    setScore({ ok: 0, pas: 0 });
    setPhase("prep");
  }

  const card = deck[idx];

  function startWord() {
    setPhase("reveal");
  }

  function startPlay() {
    timer.reset(60);
    timer.setEndCallback(() => setPhase("end"));
    timer.start();
    setPhase("play");
  }

  function move(s: "ok" | "pas") {
    setScore((prev) => ({ ...prev, [s]: prev[s] + 1 }));
    if (idx + 1 >= deck.length) {
      timer.pause();
      setPhase("end");
    } else {
      setIdx(idx + 1);
      setPhase("reveal");
      timer.pause();
    }
  }

  if (!category) {
    return (
      <GameShell title="Sessiz Sinema" desc="Kelimeyi söylemeden canlandır; partnerin tahmin etsin." onBack={onBack}>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(Object.keys(CHARADES_CATEGORY_LABELS) as CharadesCategory[]).map((cat) => {
            const meta = CHARADES_CATEGORY_LABELS[cat];
            const count = CHARADES_ITEMS.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => pickCategory(cat)}
                className="rounded-2xl border bg-card p-4 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
              >
                <div className="text-3xl"><Art name={meta.art} /></div>
                <p className="mt-1.5 text-sm font-semibold">{meta.title}</p>
                <p className="text-[10px] text-muted-foreground">{count} kelime</p>
              </button>
            );
          })}
        </div>
      </GameShell>
    );
  }

  if (!card) return null;

  return (
    <GameShell
      title={`Sessiz Sinema · ${CHARADES_CATEGORY_LABELS[category].title}`}
      onBack={category === null ? onBack : () => setCategory(null)}
    >
      {phase === "prep" && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Roller</p>
            <div className="flex justify-center gap-3 text-sm">
              <span className="rounded-full bg-primary/10 text-primary px-4 py-1.5 font-semibold">
                Canlandıran: {actorName}
              </span>
              <span className="rounded-full bg-muted px-4 py-1.5">Tahminci: {actor === "me" ? partnerName() : me?.name}</span>
            </div>
            <p className="text-xs text-muted-foreground">Kartı sadece canlandıran açsın. 60 saniye içinde tahmin ettir.</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() => setActor((a) => (a === "me" ? "partner" : "me"))}
              >
                Rolü Değiştir
              </Button>
              <Button size="lg" onClick={startWord}>
                Kartı Aç
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {phase === "reveal" && card && (
        <Card className="border-primary/40">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Sadece {actorName} görebilir
            </p>
            <p className="font-display text-3xl sm:text-4xl font-bold text-primary">{card.word}</p>
            <Button size="lg" onClick={startPlay}>
              <Play className="h-4 w-4" />
              Süre Başlasın
            </Button>
          </CardContent>
        </Card>
      )}

      {phase === "play" && card && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant={timer.left <= 10 ? "destructive" : "secondary"} className="font-mono text-sm">
              <Timer className="size-3.5" aria-hidden /> {timer.left}s
            </Badge>
            <div className="flex gap-2 text-xs">
              <span className="rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 px-2.5 py-1">
                Bildi {score.ok}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1">Pas {score.pas}</span>
            </div>
          </div>
          <Card className="border-primary/30">
            <CardContent className="p-8 text-center">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Canlandırılan</p>
              <p className="font-display text-2xl sm:text-3xl font-bold">{card.word}</p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" className="h-16" onClick={() => move("ok")}>
              <Check className="h-4 w-4 mr-1.5" />
              Bildi!
            </Button>
            <Button size="lg" variant="outline" className="h-16" onClick={() => move("pas")}>
              <Pause className="h-4 w-4 mr-1.5" />
              Pas
            </Button>
          </div>
        </div>
      )}

      {phase === "end" && (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <p className="text-4xl"><Art name="maske" /></p>
            <p className="font-display text-3xl font-bold">
              {score.ok}
              <span className="text-lg text-muted-foreground"> kelime canlandırıldı</span>
            </p>
            <p className="text-sm text-muted-foreground">Pas: {score.pas} · Canlandıran: {actorName}</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button variant="outline" onClick={() => setCategory(null)}>
                Kategori Seç
              </Button>
              <Button
                onClick={() => {
                  setActor((a) => (a === "me" ? "partner" : "me"));
                  setDeck(shuffle(CHARADES_ITEMS.filter((i) => i.category === category)));
                  setIdx(0);
                  setScore({ ok: 0, pas: 0 });
                  setPhase("prep");
                }}
              >
                Yeni Tur
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}

// ---------- Şişe Çevirme ----------

export function SiseCevirmeGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [target, setTarget] = useState<"me" | "partner" | null>(null);
  const [cardType, setCardType] = useState<"dogruluk" | "cesaret" | null>(null);
  const [card, setCard] = useState<(typeof TRUTH_DARE_ITEMS)[number] | null>(null);

  function spin() {
    if (spinning) return;
    setCard(null);
    setCardType(null);
    setTarget(null);
    const choice: "me" | "partner" = Math.random() < 0.5 ? "me" : "partner";
    const currentMod = ((rotation % 360) + 360) % 360;
    const base = choice === "me" ? 0 : 180;
    const delta = (base - currentMod + 360) % 360;
    const spins = 3 + Math.floor(Math.random() * 2);
    setRotation(rotation + spins * 360 + delta);
    setSpinning(true);
    setTimeout(() => {
      setSpinning(false);
      setTarget(choice);
    }, 3200);
  }

  function draw(type: "dogruluk" | "cesaret") {
    const typed = TRUTH_DARE_ITEMS.filter((i) => i.type === type);
    setCard(typed[Math.floor(Math.random() * typed.length)]);
    setCardType(type);
  }

  const targetName = target === "me" ? me?.name ?? "Sen" : partnerName();

  return (
    <GameShell title="Şişe Çevirme" desc="Şişeyi çevir; kime gelirse o, doğruluk ya da cesaret çeker." onBack={onBack}>
      <Card>
        <CardContent className="p-8 sm:p-10 flex items-center justify-center gap-6 sm:gap-10">
          <div className={`flex flex-col items-center gap-1.5 transition-opacity ${target === "partner" ? "opacity-100" : "opacity-60"}`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-bold text-lg">
              {partnerName().charAt(0)}
            </div>
            <p className="text-xs font-medium">{partnerName()}</p>
          </div>

          <button
            onClick={spin}
            disabled={spinning}
            aria-label="Şişeyi çevir"
            className="relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-secondary/60 hover:from-primary/25 transition-colors"
          >
            <motion.div
              animate={{ rotate: rotation }}
              transition={{ duration: 3, ease: [0.2, 0.8, 0.2, 1] }}
              className="h-full w-full flex items-center justify-center"
            >
              <svg viewBox="0 0 60 100" className="h-32 w-20 drop-shadow-md">
                <path
                  d="M27 4 h6 v10 c0 4 6 8 6 16 v58 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 v-58 c0 -8 6 -12 6 -16 z"
                  fill="oklch(0.645 0.246 16.439)"
                  opacity="0.9"
                />
                <rect x="26" y="2" width="8" height="8" rx="2" fill="oklch(0.41 0.159 10.272)" />
                <path d="M25 62 c0 -10 10 -10 10 0 v22 h-10 z" fill="oklch(0.985 0.005 20)" opacity="0.35" />
              </svg>
            </motion.div>
          </button>

          <div className={`flex flex-col items-center gap-1.5 transition-opacity ${target === "me" ? "opacity-100" : "opacity-60"}`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
              {me?.name?.charAt(0) ?? "?"}
            </div>
            <p className="text-xs font-medium">{me?.name} (Sen)</p>
          </div>
        </CardContent>
      </Card>

      {!target && !spinning && (
        <Button className="w-full" size="lg" onClick={spin}>
          <Dices className="h-4 w-4" />
          Şişeyi Çevir
        </Button>
      )}

      {spinning && (
        <p className="text-center text-sm text-muted-foreground animate-pulse">Şişe dönüyor...</p>
      )}

      {target && !card && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <Card className="border-primary/40">
            <CardContent className="p-5 text-center">
              <p className="font-display text-2xl font-bold">{targetName}</p>
              <p className="text-sm text-muted-foreground mt-1">sıra sende! Doğruluk mu, cesaret mi?</p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" variant="outline" className="h-20 flex-col gap-1 border-amber-500/50" onClick={() => draw("dogruluk")}>
              <CircleHelp className="h-5 w-5 text-amber-600" />
              <span className="font-semibold">Doğruluk</span>
            </Button>
            <Button size="lg" className="h-20 flex-col gap-1" onClick={() => draw("cesaret")}>
              <Sparkles className="h-5 w-5" />
              <span className="font-semibold">Cesaret</span>
            </Button>
          </div>
        </motion.div>
      )}

      {card && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <Card className={`border-2 ${card.type === "cesaret" ? "border-primary/50" : "border-amber-500/50"}`}>
            <CardContent className="p-8 sm:p-10 text-center min-h-36 flex flex-col items-center justify-center gap-3">
              <Badge variant="secondary">
                {card.type === "dogruluk" ? "Doğruluk" : "Cesaret"} · Sıra: {targetName}
              </Badge>
              <p className="font-display text-lg sm:text-xl font-semibold leading-relaxed">{card.text}</p>
            </CardContent>
          </Card>
          <Button className="w-full" size="lg" onClick={spin}>
            <RotateCcw className="h-4 w-4" />
            Şişeyi Tekrar Çevir
          </Button>
        </motion.div>
      )}
    </GameShell>
  );
}
