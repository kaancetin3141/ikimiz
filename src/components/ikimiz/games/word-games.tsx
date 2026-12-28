"use client";

// Kelime ve beceri oyunları: Asmaca, Sıcak Soğuk, Kör Sıralama

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, Flame, Heart, Puzzle, RotateCcw, Snowflake, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { HANGMAN_CATEGORIES, HANGMAN_LETTERS, HANGMAN_MAX_WRONG } from "@/lib/content/games-extra";
import { cn } from "@/lib/utils";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- Asmaca ----------

export function AsmacaGame({ onBack }: { onBack: () => void }) {
  const [catId, setCatId] = useState<string | null>(null);
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0);
  const [status, setStatus] = useState<"play" | "win" | "lose">("play");

  const cat = HANGMAN_CATEGORIES.find((c) => c.id === catId);

  function pickCategory(id: string) {
    const c = HANGMAN_CATEGORIES.find((x) => x.id === id);
    if (!c) return;
    setCatId(id);
    startWord(c);
  }

  function startWord(c = cat) {
    if (!c) return;
    const pool = c.words.filter((w) => w !== word);
    setWord(pool[Math.floor(Math.random() * pool.length)] ?? c.words[0]);
    setGuessed([]);
    setWrong(0);
    setStatus("play");
  }

  function guess(letter: string) {
    if (status !== "play" || guessed.includes(letter)) return;
    const next = [...guessed, letter];
    setGuessed(next);
    const letters = word.toLocaleUpperCase("tr-TR").split("");
    if (!letters.includes(letter)) {
      const w = wrong + 1;
      setWrong(w);
      if (w >= HANGMAN_MAX_WRONG) setStatus("lose");
    } else if (letters.every((l) => next.includes(l))) {
      setStatus("win");
    }
  }

  if (!cat) {
    return (
      <GameShell title="Asmaca" desc="Kelimeyi harf harf tahmin et; altı yanlışta kalp biter!" onBack={onBack}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {HANGMAN_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => pickCategory(c.id)}
              className="rounded-2xl border bg-card p-4 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
            >
              <div className="text-3xl"><Art name={c.art} /></div>
              <p className="mt-1.5 text-sm font-semibold">{c.title}</p>
              <p className="text-[10px] text-muted-foreground">{c.words.length} kelime</p>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  const letters = word.toLocaleUpperCase("tr-TR").split("");
  const lives = HANGMAN_MAX_WRONG - wrong;

  return (
    <GameShell
      title={`Asmaca · ${cat.title}`}
      desc="Harf tahmin et, kelimeyi kurtar."
      onBack={catId ? () => setCatId(null) : onBack}
    >
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: HANGMAN_MAX_WRONG }).map((_, i) => (
          <Heart
            key={i}
            className={cn(
              "h-5 w-5 transition-colors",
              i < lives ? "fill-rose-500 text-rose-500" : "text-muted-foreground/30"
            )}
          />
        ))}
      </div>

      {status === "play" && (
        <Card>
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="flex justify-center gap-1.5 sm:gap-2.5 flex-wrap">
              {letters.map((l, i) => (
                <span
                  key={i}
                  className="inline-flex h-10 w-8 sm:h-12 sm:w-10 items-center justify-center border-b-3 border-primary/40 font-display text-xl sm:text-2xl font-bold"
                >
                  {guessed.includes(l) ? l : ""}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
              {HANGMAN_LETTERS.map((l) => {
                const used = guessed.includes(l);
                const hit = used && letters.includes(l);
                return (
                  <button
                    key={l}
                    onClick={() => guess(l)}
                    disabled={used}
                    aria-label={`${l} harfini tahmin et`}
                    className={cn(
                      "h-9 sm:h-10 rounded-lg border text-sm font-semibold transition-colors",
                      used && hit && "bg-emerald-600 text-white border-emerald-600",
                      used && !hit && "bg-rose-600/10 text-rose-700 dark:text-rose-400 border-rose-600/30 line-through",
                      !used && "hover:bg-muted hover:border-primary/40"
                    )}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {status === "win" && (
        <Card className="border-emerald-600/40 bg-emerald-600/5">
          <CardContent className="p-8 text-center space-y-2">
            <Trophy className="h-8 w-8 mx-auto text-emerald-600" />
            <p className="font-display text-2xl font-bold">Buldun!</p>
            <p className="text-lg font-semibold">{word}</p>
            <p className="text-xs text-muted-foreground">{lives} canın kaldı</p>
            <Button className="mt-2" onClick={() => startWord()}>
              Yeni Kelime
            </Button>
          </CardContent>
        </Card>
      )}

      {status === "lose" && (
        <Card className="border-rose-600/40 bg-rose-600/5">
          <CardContent className="p-8 text-center space-y-2">
            <Puzzle className="h-8 w-8 mx-auto text-rose-600" />
            <p className="font-display text-2xl font-bold">Kalpler bitti</p>
            <p className="text-sm text-muted-foreground">
              Kelime: <strong className="text-foreground">{word}</strong>
            </p>
            <Button className="mt-2" onClick={() => startWord()}>
              Yeni Kelime
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center">
        <Button variant="ghost" size="sm" onClick={() => setCatId(null)}>
          Kategori Seç
        </Button>
      </div>
    </GameShell>
  );
}

// ---------- Sıcak Soğuk ----------

function heatFeedback(diff: number): { label: string; art: ArtName; className: string } {
  if (diff <= 3) return { label: "Ateş gibi!", art: "alev", className: "text-rose-600" };
  if (diff <= 10) return { label: "Çok sıcak", art: "termometre", className: "text-orange-500" };
  if (diff <= 25) return { label: "Sıcak", art: "yuz-mutlu", className: "text-amber-600" };
  if (diff <= 45) return { label: "Ilık", art: "yuz-duz", className: "text-teal-600" };
  if (diff <= 70) return { label: "Serin", art: "kartanesi", className: "text-cyan-700" };
  return { label: "Buz gibi soğuk", art: "kartanesi", className: "text-sky-700" };
}

export function SicakSogukGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [phase, setPhase] = useState<"set" | "pass" | "guess" | "win" | "lose">("set");
  const [secret, setSecret] = useState("");
  const [guessInput, setGuessInput] = useState("");
  const [history, setHistory] = useState<{ value: number; heat: string }[]>([]);
  const [setter, setSetter] = useState<"me" | "partner">("me");

  const setterName = setter === "me" ? me?.name ?? "Sen" : partnerName();
  const guesserName = setter === "me" ? partnerName() : me?.name ?? "Sen";

  function saveSecret() {
    const n = parseInt(secret, 10);
    if (isNaN(n) || n < 1 || n > 100) return;
    setHistory([]);
    setPhase("pass");
  }

  function makeGuess() {
    const n = parseInt(guessInput, 10);
    if (isNaN(n) || n < 1 || n > 100) return;
    const s = parseInt(secret, 10);
    const diff = Math.abs(s - n);
    const heat = heatFeedback(diff);
    const next = [...history, { value: n, heat: heat.label }];
    setHistory(next);
    setGuessInput("");
    if (diff === 0) {
      setPhase("win");
    } else if (next.length >= 8) {
      setPhase("lose");
    }
  }

  function swap() {
    setSetter((s) => (s === "me" ? "partner" : "me"));
    setSecret("");
    setGuessInput("");
    setHistory([]);
    setPhase("set");
  }

  return (
    <GameShell
      title="Sıcak Soğuk"
      desc="1-100 arası gizli bir sayı seç; partnerin 8 tahmin hakkıyla bulmaya çalışsın."
      onBack={onBack}
    >
      {phase === "set" && (
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <Flame className="h-8 w-8 mx-auto text-primary" />
            <p className="text-sm">
              <strong>{setterName}</strong>, 1 ile 100 arası gizli bir sayı seç:
            </p>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Gizli sayı (1-100)"
              className="text-center font-display text-2xl"
              maxLength={3}
            />
            <Button size="lg" className="w-full" onClick={saveSecret}>
              Kaydet ve Telefonu Geç
            </Button>
          </CardContent>
        </Card>
      )}

      {phase === "pass" && (
        <PassScreen to={guesserName} hint="Sayıyı görmesin diye telefonu ona ver..." onReady={() => setPhase("guess")} />
      )}

      {phase === "guess" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={history.length} total={8} />
            <Badge variant="outline">Tahminci: {guesserName}</Badge>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex gap-2">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && makeGuess()}
                  placeholder="Tahminin (1-100)"
                  className="text-center font-display text-xl"
                  maxLength={3}
                />
                <Button onClick={makeGuess}>Tahmin Et</Button>
              </div>

              {history.length > 0 && (
                <div className="space-y-1.5 max-h-64 overflow-y-auto scroll-thin">
                  {history.map((h, i) => {
                    const diff = Math.abs(parseInt(secret, 10) - h.value);
                    const heat = heatFeedback(diff);
                    const last = i === history.length - 1;
                    return (
                      <AnimatePresence key={i}>
                        <motion.div
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={cn(
                            "flex items-center justify-between rounded-lg px-3 py-2 text-sm",
                            last ? "bg-muted font-medium" : "text-muted-foreground"
                          )}
                        >
                          <span className="font-mono">{h.value}</span>
                          <span className={cn("flex items-center gap-1", heat.className)}>
                            <Art name={heat.art} /> {heat.label}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {phase === "win" && (
        <Card className="border-emerald-600/40 bg-emerald-600/5">
          <CardContent className="p-8 text-center space-y-3">
            <Trophy className="h-8 w-8 mx-auto text-emerald-600" />
            <p className="font-display text-2xl font-bold">Buldun!</p>
            <p className="text-sm text-muted-foreground">
              Gizli sayı <strong className="text-foreground font-display text-lg">{secret}</strong> · {history.length} tahminde
            </p>
            <Button onClick={swap}>Rolleri Değiştir</Button>
          </CardContent>
        </Card>
      )}

      {phase === "lose" && (
        <Card className="border-rose-600/40 bg-rose-600/5">
          <CardContent className="p-8 text-center space-y-3">
            <Snowflake className="h-8 w-8 mx-auto text-rose-600" />
            <p className="font-display text-2xl font-bold">8 tahmin bitti</p>
            <p className="text-sm text-muted-foreground">
              Gizli sayı <strong className="text-foreground font-display text-lg">{secret}</strong> idi
            </p>
            <Button onClick={swap}>Rolleri Değiştir</Button>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}

// ---------- Kör Sıralama ----------

const KOR_TOTAL = 10;
const KOR_MAX = 50;

export function KorSiralamaGame({ onBack }: { onBack: () => void }) {
  const [slots, setSlots] = useState<(number | null)[]>(Array(KOR_TOTAL).fill(null));
  const [pool, setPool] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [status, setStatus] = useState<"play" | "over">("play");
  const [best, setBest] = useState(0);

  function newGame() {
    const nums = shuffle(Array.from({ length: KOR_MAX }, (_, i) => i + 1));
    setPool(nums.slice(KOR_TOTAL));
    setSlots(Array(KOR_TOTAL).fill(null));
    setCurrent(nums[0]);
    setStatus("play");
  }

  function place(slot: number) {
    if (current === null || slots[slot] !== null) return;
    const leftVals = slots.slice(0, slot).filter((v): v is number => v !== null);
    const rightVals = slots.slice(slot + 1).filter((v): v is number => v !== null);
    const legal =
      leftVals.every((v) => v < current) && rightVals.every((v) => v > current);
    if (!legal) {
      setStatus("over");
      setCurrent(null);
      return;
    }
    const next = [...slots];
    next[slot] = current;
    setSlots(next);
    const placed = next.filter((v): v is number => v !== null).length;
    setBest((b) => Math.max(b, placed));
    if (placed === KOR_TOTAL || pool.length === 0) {
      setCurrent(null);
      setStatus("over");
    } else {
      setCurrent(pool[0]);
      setPool((p) => p.slice(1));
    }
  }

  const placedCount = useMemo(() => slots.filter((v) => v !== null).length, [slots]);

  return (
    <GameShell
      title="Kör Sıralama"
      desc="Gelen sayıları sonrakini görmeden küçükten büyüğe 10 kutuya diz! Sırayı bozan sayı oyunu bitirir."
      onBack={onBack}
    >
      <div className="flex items-center justify-between">
        <Badge variant="secondary">Yerleşen: {placedCount}/{KOR_TOTAL}</Badge>
        {best > 0 && <Badge variant="outline">En iyi: {best}</Badge>}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {slots.map((v, i) => (
          <button
            key={i}
            onClick={() => place(i)}
            disabled={status !== "play" || v !== null || current === null}
            aria-label={`${i + 1}. kutu`}
            className={cn(
              "flex h-14 sm:h-16 flex-col items-center justify-center rounded-xl border-2 transition-all",
              v !== null
                ? "border-primary/50 bg-primary/10"
                : status === "play"
                  ? "border-dashed hover:border-primary/50 hover:bg-muted"
                  : "border-dashed opacity-50"
            )}
          >
            {v !== null ? (
              <span className="font-display text-xl font-bold">{v}</span>
            ) : (
              <ArrowDown className="h-4 w-4 text-muted-foreground/40" />
            )}
            <span className="text-[9px] text-muted-foreground">{i + 1}</span>
          </button>
        ))}
      </div>

      {status === "play" && (
        <Card className="border-primary/40">
          <CardContent className="p-5 text-center space-y-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Sıradaki sayı</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={current ?? "none"}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="font-display text-5xl font-bold text-primary"
              >
                {current ?? "-"}
              </motion.p>
            </AnimatePresence>
            <p className="text-xs text-muted-foreground">Hangi kutuya koymak istersin? (Soldan sağa artan)</p>
          </CardContent>
        </Card>
      )}

      {status === "over" && (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-6 text-center space-y-2">
            <p className="font-display text-3xl font-bold">{placedCount} sayı dizdin</p>
            <p className="text-sm text-muted-foreground">
              {placedCount === KOR_TOTAL
                ? "Mükemmel! Tüm kutular doğru sıralandı"
                : "Sıra bozuldu! Bir dahaki sefere daha dikkatli."}
            </p>
            <Button className="mt-1" onClick={newGame}>
              <RotateCcw className="h-4 w-4" />
              Yeniden Oyna
            </Button>
          </CardContent>
        </Card>
      )}

      {status === "play" && current === null && slots.every((v) => v === null) && (
        <div className="text-center">
          <Button size="lg" onClick={newGame}>
            Oyunu Başlat
          </Button>
        </div>
      )}
    </GameShell>
  );
}
