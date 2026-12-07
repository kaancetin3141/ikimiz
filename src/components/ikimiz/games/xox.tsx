"use client";

// XOX: Klasik 3x3 — iki kişilik ya da minimax bilgisayara karşı

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Handshake, Loader2, RotateCcw, Trophy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell } from "./shared";
import { cn } from "@/lib/utils";

// ---------- Sabitler ve yardımcılar ----------

type Mark = "X" | "O";
type Mode = "iki" | "bilgisayar";
type BoardState = (Mark | null)[];
type RoundResult = Mark | "berabere" | null;

const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const EMPTY_BOARD: BoardState = Array(9).fill(null);
const AI_THINK_MS = 500;

function getWinner(b: BoardState): { mark: Mark; line: number[] } | null {
  for (const line of LINES) {
    const [a, b2, c] = line;
    const v = b[a];
    if (v && v === b[b2] && v === b[c]) return { mark: v, line };
  }
  return null;
}

// Minimax: kazancını erken, kaybını geç alacak şekilde derinlik ağırlıklı puanlar
function minimax(b: BoardState, toMove: Mark, ai: Mark, depth: number): number {
  const w = getWinner(b);
  if (w) return w.mark === ai ? 10 - depth : depth - 10;
  if (b.every((v) => v !== null)) return 0;
  let best = toMove === ai ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    const next = [...b];
    next[i] = toMove;
    const score = minimax(next, toMove === "X" ? "O" : "X", ai, depth + 1);
    best = toMove === ai ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

// Eşit iyilikteki hamleler arasından rastgele seçer — her el aynı oynamasın
function bestMove(b: BoardState, ai: Mark): number {
  const other: Mark = ai === "X" ? "O" : "X";
  let best = -Infinity;
  let candidates: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    const next = [...b];
    next[i] = ai;
    const score = minimax(next, other, ai, 1);
    if (score > best) {
      best = score;
      candidates = [i];
    } else if (score === best) {
      candidates.push(i);
    }
  }
  if (candidates.length === 0) {
    const first = b.findIndex((v) => v === null);
    return first === -1 ? 0 : first;
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

// ---------- Oyun ----------

export function XoxGame({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD);
  const [turn, setTurn] = useState<Mark>("X");
  const [result, setResult] = useState<RoundResult>(null);
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0, berabere: 0 });
  const [round, setRound] = useState(1);
  const [nextStarter, setNextStarter] = useState<Mark>("X");
  const [thinking, setThinking] = useState(false);
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Bileşen kaldırılırken bekleyen bilgisayar hamlesini temizle
  useEffect(() => {
    return () => {
      if (aiTimer.current) clearTimeout(aiTimer.current);
    };
  }, []);

  const names: Record<Mark, string> =
    mode === "bilgisayar" ? { X: "Sen (X)", O: "Bilgisayar (O)" } : { X: "Siz (X)", O: "Partner (O)" };

  function clearAiTimer() {
    if (aiTimer.current) {
      clearTimeout(aiTimer.current);
      aiTimer.current = null;
    }
  }

  function freshSession() {
    clearAiTimer();
    setBoard(EMPTY_BOARD);
    setTurn("X");
    setResult(null);
    setWinLine(null);
    setScores({ X: 0, O: 0, berabere: 0 });
    setRound(1);
    setNextStarter("X");
    setThinking(false);
  }

  function startGame(m: Mode) {
    freshSession();
    setMode(m);
  }

  function backToModeSelect() {
    freshSession();
    setMode(null);
  }

  function resetScores() {
    setScores({ X: 0, O: 0, berabere: 0 });
  }

  // Bilgisayar hamlesini gecikmeli hesapla ve uygula; düşünürken tahta kilitli
  function scheduleAi(b: BoardState) {
    clearAiTimer();
    setThinking(true);
    aiTimer.current = setTimeout(() => {
      aiTimer.current = null;
      const move = bestMove(b, "O");
      setThinking(false);
      applyMove(b, "O", move);
    }, AI_THINK_MS);
  }

  function applyMove(b: BoardState, mark: Mark, i: number) {
    const next = [...b];
    next[i] = mark;
    setBoard(next);

    const w = getWinner(next);
    if (w) {
      setResult(w.mark);
      setWinLine(w.line);
      setScores((s) => ({ ...s, [w.mark]: s[w.mark] + 1 }));
      // Kaybeden sonraki ele başlar
      setNextStarter(w.mark === "X" ? "O" : "X");
      return;
    }
    if (next.every((v) => v !== null)) {
      setResult("berabere");
      setScores((s) => ({ ...s, berabere: s.berabere + 1 }));
      // Beraberede başlayan sırası değişir
      setNextStarter((ns) => (ns === "X" ? "O" : "X"));
      return;
    }
    const other: Mark = mark === "X" ? "O" : "X";
    setTurn(other);
    if (mode === "bilgisayar" && mark === "X") scheduleAi(next);
  }

  function play(i: number) {
    if (result || thinking || board[i]) return;
    if (mode === "bilgisayar" && turn === "O") return;
    applyMove(board, turn, i);
  }

  function newRound() {
    clearAiTimer();
    setBoard(EMPTY_BOARD);
    setTurn(nextStarter);
    setResult(null);
    setWinLine(null);
    setRound((r) => r + 1);
    // Bilgisayar başlıyorsa ilk hamleyi o yapar
    if (mode === "bilgisayar" && nextStarter === "O") scheduleAi(EMPTY_BOARD);
  }

  // ---------- Mod seçim ekranı ----------

  if (!mode) {
    return (
      <GameShell title="XOX" desc="Klasik üç taş oyunu — aynı telefonda ya da bilgisayara karşı." onBack={onBack}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
          <button
            onClick={() => startGame("iki")}
            className="rounded-2xl border bg-card p-6 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
          >
            <Users className="h-7 w-7 mx-auto text-primary" />
            <p className="mt-2 font-display font-semibold">İki Kişi</p>
            <p className="mt-1 text-xs text-muted-foreground">Aynı telefonda sırayla oynayın</p>
          </button>
          <button
            onClick={() => startGame("bilgisayar")}
            className="rounded-2xl border bg-card p-6 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
          >
            <Bot className="h-7 w-7 mx-auto text-primary" />
            <p className="mt-2 font-display font-semibold">Bilgisayara Karşı</p>
            <p className="mt-1 text-xs text-muted-foreground">Sen X'sin, bilgisayar pes etmez!</p>
          </button>
        </div>
      </GameShell>
    );
  }

  const boardLocked = result !== null || thinking;

  // Sonuç bandı içerikleri
  const resultVisual: { icon: typeof Trophy; cardClass: string; iconClass: string; text: string } | null = !result
    ? null
    : result === "berabere"
      ? {
          icon: Handshake,
          cardClass: "border-amber-600/40 bg-amber-600/5",
          iconClass: "text-amber-600",
          text: "Berabere! 🤝",
        }
      : result === "X"
        ? {
            icon: Trophy,
            cardClass: "border-emerald-600/40 bg-emerald-600/5",
            iconClass: "text-emerald-600",
            text: mode === "bilgisayar" ? "Kazandın! 🎉" : "X kazandı! 🎉",
          }
        : mode === "bilgisayar"
          ? {
              icon: Bot,
              cardClass: "border-rose-600/40 bg-rose-600/5",
              iconClass: "text-rose-600",
              text: "Bilgisayar kazandı",
            }
          : {
              icon: Trophy,
              cardClass: "border-emerald-600/40 bg-emerald-600/5",
              iconClass: "text-emerald-600",
              text: "O kazandı! 🎉",
            };

  const ResultIcon = resultVisual?.icon ?? Trophy;

  return (
    <GameShell
      title="XOX"
      desc={mode === "bilgisayar" ? "Bilgisayara karşı: sen X, makine O." : "İki kişi: X başlar, sırayla oynayın."}
      onBack={onBack}
    >
      <div className="flex items-center justify-between w-full max-w-md mx-auto">
        <Badge variant="secondary">El {round}</Badge>
        <Button variant="ghost" size="sm" onClick={resetScores}>
          <RotateCcw className="h-4 w-4" />
          Skoru Sıfırla
        </Button>
      </div>

      {/* Skor tablosu */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-md mx-auto">
        {([
          { key: "X" as const, label: names.X, value: scores.X },
          { key: "berabere" as const, label: "Berabere", value: scores.berabere },
          { key: "O" as const, label: names.O, value: scores.O },
        ]).map((cell) => (
          <div
            key={cell.key}
            className={cn(
              "rounded-xl border bg-card p-3 text-center transition-colors",
              !result &&
                cell.key === turn &&
                (cell.key === "X" ? "border-rose-500/50 bg-rose-500/5" : "border-violet-500/50 bg-violet-500/5")
            )}
          >
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground truncate">{cell.label}</p>
            <p className="font-display text-2xl font-bold">{cell.value}</p>
          </div>
        ))}
      </div>

      {/* Sıra / düşünme göstergesi */}
      <div className="flex items-center justify-center gap-2 min-h-7">
        {!result &&
          (thinking ? (
            <Badge variant="outline" className="gap-1 text-violet-600 dark:text-violet-400 border-violet-500/40">
              <Loader2 className="h-3 w-3 animate-spin" />
              Düşünüyor...
            </Badge>
          ) : (
            <>
              <Badge variant="outline">Sıra: {turn}</Badge>
              <span className="text-xs text-muted-foreground">{names[turn]}</span>
            </>
          ))}
      </div>

      {/* Tahta */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-md mx-auto">
        {board.map((mark, i) => {
          const inWinLine = winLine?.includes(i) ?? false;
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => play(i)}
              disabled={boardLocked || mark !== null || (mode === "bilgisayar" && turn === "O")}
              whileTap={!boardLocked && mark === null ? { scale: 0.94 } : undefined}
              animate={inWinLine ? { scale: [1, 1.14, 1] } : { scale: 1 }}
              transition={inWinLine ? { duration: 0.7, repeat: Infinity, repeatDelay: 0.3 } : { duration: 0.2 }}
              aria-label={`${i + 1}. kare${mark ? ` — ${mark}` : ", boş"}`}
              className={cn(
                "flex aspect-square min-h-16 w-full items-center justify-center rounded-xl border-2 font-display text-4xl sm:text-5xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                inWinLine
                  ? mark === "X"
                    ? "border-rose-500 bg-rose-500/10"
                    : "border-violet-500 bg-violet-500/10"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted"
              )}
            >
              <AnimatePresence>
                {mark && (
                  <motion.span
                    key={mark}
                    initial={{ scale: 0, rotate: -40, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 18 }}
                    className={mark === "X" ? "text-rose-500" : "text-violet-500"}
                  >
                    {mark}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Sonuç bandı */}
      <AnimatePresence>
        {result && resultVisual && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
          >
            <Card className={resultVisual.cardClass}>
              <CardContent className="p-6 text-center space-y-3">
                <ResultIcon className={cn("h-8 w-8 mx-auto", resultVisual.iconClass)} />
                <p className="font-display text-2xl font-bold">{resultVisual.text}</p>
                <p className="text-xs text-muted-foreground">Sonraki eli {names[nextStarter]} başlatır</p>
                <Button onClick={newRound}>Yeni El</Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center">
        <Button variant="ghost" size="sm" onClick={backToModeSelect}>
          Mod Değiştir
        </Button>
      </div>
    </GameShell>
  );
}
