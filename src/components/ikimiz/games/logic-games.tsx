"use client";

// Sudoku ve Aktarma

import { useEffect, useRef, useState } from "react";
import { Eraser, Lightbulb, Pause, Pencil, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CAP, FIELD, LINES, type Metro, newMetro, patience, type Shape, stepMetro, tapStation } from "@/lib/metro";
import { range } from "@/lib/play/types";
import { makeSudoku, peersOf } from "@/lib/sudoku";
import { cn } from "@/lib/utils";
import { GameShell } from "./shared";
import { EndCard, StartCard, useBest } from "./solo-kit";

type Back = { onBack: () => void };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// ---------- Sudoku ----------

const LEVELS = [{ id: "kolay", title: "Kolay", clues: 42 }, { id: "orta", title: "Orta", clues: 34 }, { id: "zor", title: "Zor", clues: 27 }];

export function SudokuGame({ onBack }: Back) {
  const [level, setLevel] = useState(LEVELS[0]);
  const [g, setG] = useState<{ puzzle: number[]; solution: number[]; cells: number[]; notes: number[][]; miss: number } | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [note, setNote] = useState(false);
  const [secs, setSecs] = useState(0);
  const { best, submit } = useBest(`sudoku-${level.id}`, true);
  const done = !!g && g.cells.every((v, i) => v === g.solution[i]);
  const running = !!g && !done;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const start = (l: (typeof LEVELS)[number]) => {
    const { puzzle, solution } = makeSudoku(l.clues, Math.random);
    setLevel(l);
    setG({ puzzle, solution, cells: [...puzzle], notes: range(81).map(() => []), miss: 0 });
    setSel(null);
    setSecs(0);
  };
  if (!g)
    return (
      <GameShell title="Sudoku" desc="Her satır, sütun ve kutuda 1'den 9'a birer kez." onBack={onBack}>
        <StartCard art="sudoku" lines={["Her bulmacanın tek çözümü vardır.", "Kalem açıkken küçük notlar alırsın."]}>
          {LEVELS.map((l) => (
            <Button key={l.id} onClick={() => start(l)}>{l.title}</Button>
          ))}
        </StartCard>
      </GameShell>
    );
  const put = (n: number) => {
    if (sel === null || g.puzzle[sel] || done) return;
    if (note && n) {
      const notes = g.notes.map((x, i) => (i === sel ? (x.includes(n) ? x.filter((k) => k !== n) : [...x, n]) : x));
      setG({ ...g, notes });
      return;
    }
    const v = g.cells[sel] === n ? 0 : n;
    const cells = g.cells.map((x, i) => (i === sel ? v : x));
    const peers = new Set(peersOf(sel));
    const notes = g.notes.map((x, i) => (i === sel ? [] : peers.has(i) && v ? x.filter((k) => k !== v) : x));
    setG({ ...g, cells, notes, miss: g.miss + (v && v !== g.solution[sel] ? 1 : 0) });
    if (cells.every((x, i) => x === g.solution[i])) submit(secs);
  };
  const near = sel === null ? null : new Set(peersOf(sel));
  const val = sel === null ? 0 : g.cells[sel];
  return (
    <GameShell title="Sudoku" onBack={() => setG(null)}>
      <p className="flex justify-between text-sm text-muted-foreground">
        <span>{level.title}</span>
        <span className="tabular-nums">{mmss(secs)}</span>
        <span>{g.miss} hata</span>
      </p>
      <div className="mx-auto grid max-w-md grid-cols-9 overflow-hidden rounded-xl border-2 border-foreground/60">
        {g.cells.map((v, i) => {
          const bad = v !== 0 && v !== g.solution[i];
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSel(i)}
              aria-label={`${Math.floor(i / 9) + 1}. satır ${(i % 9) + 1}. sütun ${v || "boş"}`}
              className={cn(
                "flex aspect-square items-center justify-center border-border text-lg tabular-nums",
                i % 9 !== 8 && ((i % 9) % 3 === 2 ? "border-r-2 border-r-foreground/50" : "border-r"),
                i < 72 && (Math.floor(i / 9) % 3 === 2 ? "border-b-2 border-b-foreground/50" : "border-b"),
                near?.has(i) && "bg-muted/70",
                v !== 0 && v === val && "bg-primary/15",
                sel === i && "bg-primary/30",
                g.puzzle[i] ? "font-bold" : bad ? "text-rose-600" : "text-primary"
              )}
            >
              {v || (g.notes[i].length > 0 && <span className="px-0.5 text-[9px] leading-tight text-muted-foreground">{[...g.notes[i]].sort().join(" ")}</span>)}
            </button>
          );
        })}
      </div>
      {done ? (
        <EndCard art="kupa" title={mmss(secs)} onAgain={() => start(level)} again="Yeni bulmaca">
          {level.title} seviyede en iyin: {best !== null && mmss(best)}
        </EndCard>
      ) : (
        <div className="mx-auto max-w-md space-y-2">
          <div className="grid grid-cols-9 gap-1">
            {range(9).map((n) => (
              <Button key={n} variant="outline" className="h-12 px-0 text-lg" onClick={() => put(n + 1)} disabled={g.cells.filter((x, i) => x === n + 1 && g.solution[i] === x).length === 9}>
                {n + 1}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Button variant={note ? "default" : "outline"} onClick={() => setNote(!note)}><Pencil className="h-4 w-4" />Not</Button>
            <Button variant="outline" onClick={() => put(0)}><Eraser className="h-4 w-4" />Sil</Button>
            <Button
              variant="outline"
              disabled={sel === null || !!g.puzzle[sel ?? 0]}
              onClick={() => {
                if (sel === null) return;
                const cells = g.cells.map((x, i) => (i === sel ? g.solution[i] : x));
                setG({ ...g, cells, puzzle: g.puzzle.map((x, i) => (i === sel ? g.solution[i] : x)) });
              }}
            >
              <Lightbulb className="h-4 w-4" />
              İpucu
            </Button>
          </div>
        </div>
      )}
    </GameShell>
  );
}

// ---------- Aktarma ----------

const Glyph = ({ s, x, y, r, fill, stroke }: { s: Shape; x: number; y: number; r: number; fill: string; stroke?: string }) => {
  const p = { fill, stroke, strokeWidth: stroke ? 3 : 0 };
  return s === 0 ? <circle cx={x} cy={y} r={r} {...p} /> : s === 1 ? <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} rx={r * 0.2} {...p} /> : <path d={`M${x} ${y - r * 1.1}L${x + r * 1.1} ${y + r * 0.85}H${x - r * 1.1}Z`} strokeLinejoin="round" {...p} />;
};

export function AktarmaGame({ onBack }: Back) {
  const game = useRef<Metro | null>(null);
  const [frame, setFrame] = useState<Metro | null>(null);
  const [line, setLine] = useState(0);
  const [paused, setPaused] = useState(false);
  const { best, submit } = useBest("aktarma");
  const live = !!frame && !frame.over && !paused;
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      const m = game.current!;
      stepMetro(m, 0.08, Math.random);
      if (m.over) submit(m.done);
      setFrame(structuredClone(m));
    }, 80);
    return () => clearInterval(id);
  }, [live, submit]);
  const start = () => {
    game.current = newMetro(Math.random);
    setFrame(structuredClone(game.current));
    setLine(0);
    setPaused(false);
  };
  const m = frame;
  if (!m)
    return (
      <GameShell title="Aktarma" desc="İstanbul'un altında kendi metro ağını kur." onBack={onBack}>
        <StartCard art="metro" lines={["Bir hat seç, durakları sırayla dokunarak bağla.", "Yolcular kendi şeklindeki durağa gitmek ister.", "Hattın ucuna tekrar dokununca durak çıkar.", "Bir durak uzun süre taşarsa oyun biter."]}>
          <Button onClick={start}>Ağı kur</Button>
        </StartCard>
      </GameShell>
    );
  return (
    <GameShell title="Aktarma" onBack={() => setFrame(null)}>
      <div className="flex items-center justify-between text-sm">
        <b className="tabular-nums">{m.done} yolcu</b>
        <span className="text-muted-foreground">{m.stations.length} durak</span>
        <Button size="sm" variant="ghost" onClick={() => setPaused(!paused)}>
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          {paused ? "Devam" : "Durdur"}
        </Button>
      </div>
      <svg viewBox={`0 0 ${FIELD.w} ${FIELD.h}`} className="mx-auto w-full max-w-md rounded-2xl border bg-[#fbf3ea]">
        <path d={`M${FIELD.w * 0.5} 0C${FIELD.w * 0.42} 90 ${FIELD.w * 0.6} 170 ${FIELD.w * 0.5} 260S${FIELD.w * 0.2} 340 0 350`} fill="none" stroke="#bfe0ee" strokeWidth="26" />
        {m.lines.map((l, k) => l.length > 1 && <polyline key={k} points={l.map((i) => `${m.stations[i].x + (k - 1.5) * 3},${m.stations[i].y + (k - 1.5) * 3}`).join(" ")} fill="none" stroke={LINES[k]} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />)}
        {m.lines.map((l, k) => l.length === 1 && <circle key={`o${k}`} cx={m.stations[l[0]].x} cy={m.stations[l[0]].y} r="19" fill="none" stroke={LINES[k]} strokeWidth="4" />)}
        {m.trains.map((t, k) => {
          const l = m.lines[t.line];
          if (l.length < 2) return null;
          const i = Math.max(0, Math.min(l.length - 2, Math.floor(t.at)));
          const [a, b] = [m.stations[l[i]], m.stations[l[i + 1]]];
          const f = t.at - i;
          return (
            <g key={k} transform={`translate(${a.x + (b.x - a.x) * f} ${a.y + (b.y - a.y) * f}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`}>
              <rect x="-17" y="-9" width="34" height="18" rx="4" fill={LINES[t.line]} stroke="#fff" strokeWidth="1.500" />
              {range(CAP).map((n) => t.load[n] !== undefined && <Glyph key={n} s={t.load[n]} x={-11 + (n % 3) * 11} y={n < 3 ? -4 : 4} r={3} fill="#fff" />)}
            </g>
          );
        })}
        {m.stations.map((s) => (
          <g key={s.id} role="button" tabIndex={0} aria-label={`${s.name}, ${s.wait.length} yolcu`} className="cursor-pointer outline-none" onClick={() => { tapStation(game.current!, line, s.id); setFrame(structuredClone(game.current)); }}>
            <circle cx={s.x} cy={s.y} r="24" fill="transparent" />
            {s.over > 0 && <circle cx={s.x} cy={s.y} r="19" fill="none" stroke="#e11d48" strokeWidth="5" strokeDasharray={`${patience(s) * 119} 119`} transform={`rotate(-90 ${s.x} ${s.y})`} />}
            <Glyph s={s.shape} x={s.x} y={s.y} r={11} fill="#fff" stroke="#2f2547" />
            <text x={s.x} y={s.y + 25} textAnchor="middle" fontSize="9" fill="#2f2547">{s.name}</text>
            {s.wait.slice(0, 10).map((w, n) => <Glyph key={n} s={w} x={s.x + 19 + (n % 5) * 9} y={s.y - 8 + Math.floor(n / 5) * 10} r={3.6} fill="#2f2547" />)}
          </g>
        ))}
      </svg>
      {m.over ? (
        <EndCard art="metro" title={`${m.done} yolcu taşıdın`} onAgain={start}>
          Bir durak taştı. En iyin: {best}
        </EndCard>
      ) : (
        <div className="flex items-center justify-center gap-3">
          {LINES.map((c, k) => (
            <button key={c} type="button" disabled={k >= m.opened} onClick={() => setLine(k)} aria-label={`${k + 1}. hat`} aria-pressed={line === k} className={cn("h-11 w-11 rounded-full border-4 border-background disabled:opacity-20", line === k && "ring-4 ring-foreground/40")} style={{ background: c }} />
          ))}
          <Button size="sm" variant="outline" onClick={() => { const g = game.current!; g.lines[line] = []; g.trains = g.trains.filter((t) => t.line !== line); setFrame(structuredClone(g)); }}>
            Hattı sil
          </Button>
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground">Üçüncü hat 40, dördüncü hat 80 yolcuda açılır.</p>
    </GameShell>
  );
}
