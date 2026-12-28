"use client";

// Çiz Bakalım: Canvas çiz-tahmin oyunu. Bir kişi çizer, diğeri tahmin yazar.
// 60 saniyelik tur: çizen kisi sırayla kelime çizer, tahminci yazarak bildirir.

import { Art } from "@/components/ikimiz/art/art";
import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, RotateCcw, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { GameShell } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { DRAW_CATEGORIES } from "@/lib/content/games-more";

type Phase = "pick" | "prep" | "play" | "end";

const ROUND_SECONDS = 60;

interface Stroke {
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalize(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c")
    .replace(/\s+/g, " ")
    .trim();
}

export function CizBakalimGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [phase, setPhase] = useState<Phase>("pick");
  const [catId, setCatId] = useState<string | null>(null);
  const [words, setWords] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [drawer, setDrawer] = useState<"me" | "partner">("me");
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState({ me: 0, partner: 0 });
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<"ok" | "no" | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentRef = useRef<Stroke | null>(null);
  const drawingRef = useRef(false);
  const leftRef = useRef(ROUND_SECONDS);
  const guessRef = useRef("");

  const cat = DRAW_CATEGORIES.find((c) => c.id === catId);
  const drawerName = drawer === "me" ? me?.name ?? "Sen" : partnerName();
  const guesserName = drawer === "me" ? partnerName() : me?.name ?? "Sen";

  // ---------- Canvas ----------
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const all = currentRef.current ? [...strokesRef.current, currentRef.current] : strokesRef.current;
    for (const s of all) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      s.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x * w, p.y * h);
        else ctx.lineTo(p.x * w, p.y * h);
      });
      if (s.points.length === 1) {
        ctx.arc(s.points[0].x * w, s.points[0].y * h, s.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.stroke();
    }
  }, []);

  const pos = (e: PointerEvent | React.PointerEvent): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    drawingRef.current = true;
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    currentRef.current = { color: "#e11d48", width: 4, points: [pos(e)] };
    redraw();
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !currentRef.current) return;
    currentRef.current.points.push(pos(e));
    redraw();
  }

  function onPointerUp() {
    drawingRef.current = false;
    if (currentRef.current) {
      strokesRef.current.push(currentRef.current);
      currentRef.current = null;
      redraw();
    }
  }

  function clearCanvas() {
    strokesRef.current = [];
    currentRef.current = null;
    redraw();
  }

  function undo() {
    strokesRef.current.pop();
    redraw();
  }

  // ---------- Tur akışı ----------
  function pickCategory(id: string) {
    setCatId(id);
    setWords(shuffle(DRAW_CATEGORIES.find((c) => c.id === id)?.words ?? []));
    setIdx(0);
    setDrawer("me");
    setScore({ me: 0, partner: 0 });
    setPhase("prep");
  }

  function startRound() {
    clearCanvas();
    setFeedback(null);
    setGuess("");
    guessRef.current = "";
    leftRef.current = ROUND_SECONDS;
    setLeft(ROUND_SECONDS);
    setPhase("play");
  }

  // Sayaç
  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 1);
      setLeft(leftRef.current);
      if (leftRef.current <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [phase, drawer, idx]);

  function handleGuess(raw: string) {
    setGuess(raw);
    guessRef.current = raw;
    const word = words[idx];
    if (!word || leftRef.current <= 0) return;
    if (normalize(raw) === normalize(word) && raw.length > 0) {
      setScore((s) => ({ ...s, [drawer]: s[drawer] + 1 }));
      setFeedback("ok");
      setTimeout(() => {
        setFeedback(null);
        setGuess("");
        guessRef.current = "";
        clearCanvas();
        if (idx + 1 >= words.length) {
          endRound();
        } else {
          setIdx(idx + 1);
        }
      }, 900);
    }
  }

  function endRound() {
    setPhase("end");
  }

  function reset() {
    setPhase("pick");
    setCatId(null);
  }

  // ---------- Ekranlar ----------
  if (phase === "pick" || !cat) {
    return (
      <GameShell title="Çiz Bakalım" desc="Bir kişi çizer, diğeri tahmin yazar. 60 saniyede en çok bilen kazanır!" onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {DRAW_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => pickCategory(c.id)}
              className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="text-3xl shrink-0"><Art name={c.art} /></div>
              <div className="min-w-0">
                <h3 className="font-semibold">{c.title}</h3>
                <Badge variant="secondary" className="mt-2">{c.words.length} kelime</Badge>
              </div>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  if (phase === "prep") {
    return (
      <GameShell title={`Çiz Bakalım · ${cat.title}`} onBack={reset}>
        <Card className="border-dashed">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Roller</p>
            <div className="flex flex-wrap justify-center gap-3 text-sm">
              <span className="rounded-full bg-primary/10 text-primary px-4 py-1.5 font-semibold">Çizen: {drawerName}</span>
              <span className="rounded-full bg-muted px-4 py-1.5">Tahminci: {guesserName}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {drawerName} kelimeyi görür, ekrana çizer. {guesserName} aşağıdaki alana yazarak tahmin eder. Doğru yazınca otomatik geçer!
            </p>
            <Button size="lg" onClick={startRound}>Turu Başlat</Button>
          </CardContent>
        </Card>
      </GameShell>
    );
  }

  if (phase === "end") {
    const win = score.me === score.partner ? null : score.me > score.partner ? "me" : "partner";
    return (
      <GameShell title={`Çiz Bakalım · ${cat.title}`} onBack={reset}>
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name="palet" /></div>
            <p className="font-display text-3xl font-bold">
              {win === null ? "Berabere!" : `${win === "me" ? me?.name : partnerName()} kazandı!`}
            </p>
            <div className="flex justify-center gap-4 text-sm">
              <span className="rounded-full bg-muted px-4 py-1.5">{me?.name}: <strong>{score.me}</strong></span>
              <span className="rounded-full bg-muted px-4 py-1.5">{partnerName()}: <strong>{score.partner}</strong></span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={() => { setDrawer((d) => (d === "me" ? "partner" : "me")); setIdx(0); setWords(shuffle(words)); setScore({ me: 0, partner: 0 }); setPhase("prep"); }}>
                Roller Değişsin
              </Button>
              <Button onClick={reset}>Kategori Seç</Button>
            </div>
          </CardContent>
        </Card>
      </GameShell>
    );
  }

  // play
  const timeUp = left <= 0;
  return (
    <GameShell title={`Çiz Bakalım · ${cat.title}`} onBack={() => setPhase("end")}>
      <div className="flex items-center justify-between">
        <Badge variant="secondary" className={timeUp ? "text-rose-500" : ""}>
          {timeUp ? "Süre doldu!" : `${left} sn`}
        </Badge>
        <div className="flex gap-2 text-xs text-muted-foreground">
          <span>{me?.name}: {score.me}</span>
          <span>{partnerName()}: {score.partner}</span>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{drawerName}</span> çiziyor:
            </p>
            <p className="font-display text-lg font-bold text-primary">{words[idx]}</p>
          </div>
          <div className="relative rounded-xl border bg-white dark:bg-zinc-900 overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              className="block w-full h-64 sm:h-80 cursor-crosshair"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            />
            {timeUp && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/70">
                <p className="font-display text-2xl font-bold">Süre bitti!</p>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={undo}>
              <Undo2 className="h-4 w-4" />
              Geri Al
            </Button>
            <Button variant="outline" size="sm" onClick={clearCanvas}>
              <Eraser className="h-4 w-4" />
              Temizle
            </Button>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => {
              if (idx + 1 >= words.length) { endRound(); } else { setIdx(idx + 1); clearCanvas(); setGuess(""); guessRef.current = ""; setFeedback(null); }
            }}>
              <RotateCcw className="h-4 w-4" />
              Kelimeyi Geç
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-2">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{guesserName}</span>, tahminini yaz:
          </p>
          <Input
            value={guess}
            onChange={(e) => handleGuess(e.target.value)}
            placeholder="Tahminini yaz ve Enter'a bas..."
            disabled={timeUp}
            className={feedback === "ok" ? "border-emerald-500" : ""}
            onKeyDown={(e) => {
              // Input onChange zaten kontrol ediyor; Enter'da boş tahminse hiçbir şey yapma
              if (e.key === "Enter" && guess && feedback !== "ok" && normalize(guess) !== normalize(words[idx])) {
                setFeedback("no");
                setTimeout(() => setFeedback(null), 500);
              }
            }}
          />
          {feedback === "ok" && <p className="text-sm font-semibold text-emerald-600">Doğru!</p>}
        </CardContent>
      </Card>

      {timeUp && (
        <Button className="w-full" size="lg" onClick={endRound}>
          Turu Bitir
        </Button>
      )}
    </GameShell>
  );
}
