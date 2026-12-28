"use client";

// Göz Kararı, Neredeyim, Müzik Quiz, Kaç Doğumlu, Hangisi Daha, Futbol, Harf Turu

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BIRTH_YEARS, CLUB_CLUES, COMPARES, estimateScore, FOOTBALL_QUIZ, LETTER_ROUND, PLACES, ROUND_LETTERS, SIZES, TUNES, WEIGHTS } from "@/lib/content/solo-content";
import { dayKeyOf } from "@/lib/day";
import { pick, plain, range, shuffled } from "@/lib/play/types";
import { rngOf } from "@/lib/seed";
import { cn } from "@/lib/utils";
import { GameShell, ProgressPill } from "./shared";
import { Choices, EndCard, StartCard, useBest } from "./solo-kit";

const MapView = dynamic(() => import("@/components/ikimiz/map-view").then((m) => m.MapView), { ssr: false });
const rnd = Math.random;
type Back = { onBack: () => void };
const num = (n: number) => n.toLocaleString("tr-TR");

// ---------- Göz Kararı ----------

export function GozKarariGame({ onBack }: Back) {
  const [mode, setMode] = useState<"boy" | "kilo" | null>(null);
  const [qs, setQs] = useState<typeof SIZES>([]);
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [pts, setPts] = useState<number[]>([]);
  const { best, submit } = useBest(`goz-${mode}`);
  const start = (m: "boy" | "kilo") => {
    setMode(m);
    setQs(shuffled(m === "boy" ? SIZES : WEIGHTS, rnd).slice(0, 5));
    setI(0);
    setPts([]);
    setText("");
  };
  const total = pts.reduce((a, b) => a + b, 0);
  const q = qs[i];
  const shown = pts.length > i;
  const guess = Number(text.replace(",", "."));
  return (
    <GameShell title="Göz Kararı" desc={mode ? undefined : "Bak, düşün, tahmin et. Ne kadar yakınsan o kadar puan."} onBack={mode ? () => setMode(null) : onBack}>
      {!mode && (
        <StartCard art="cetvel" lines={["Beş soru, son soru çift puan.", "Yüzde 5 yakınlık tam puan getirir."]}>
          <Button onClick={() => start("boy")}>Boyutlar</Button>
          <Button onClick={() => start("kilo")}>Ağırlıklar</Button>
        </StartCard>
      )}
      {mode && q && (
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <ProgressPill current={i + 1} total={5} />
            <p className="font-display text-xl font-bold">{q.q}</p>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (shown || !(guess > 0)) return;
                const next = [...pts, estimateScore(guess, q.v) * (i === 4 ? 2 : 1)];
                setPts(next);
                if (i === 4) submit(next.reduce((a, b) => a + b, 0));
              }}
            >
              <Input inputMode="decimal" value={text} disabled={shown} onChange={(e) => setText(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="Tahminin" aria-label="Tahmin" />
              <span className="shrink-0 text-sm text-muted-foreground">{q.unit}</span>
              {!shown && <Button type="submit" disabled={!(guess > 0)}>Tamam</Button>}
            </form>
            {shown && (
              <>
                <p>
                  Gerçek değer <b>{num(q.v)} {q.unit}</b>
                </p>
                <p className="font-display text-3xl font-bold text-primary">+{pts[i]}</p>
                <Button onClick={() => { setI(i + 1); setText(""); }}>{i === 4 ? "Sonucu gör" : "Sonraki"}</Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
      {mode && !q && (
        <EndCard art={total >= 400 ? "kupa" : "cetvel"} title={`${total} / 600`} onAgain={() => start(mode)}>
          En iyin: {best}
        </EndCard>
      )}
    </GameShell>
  );
}

// ---------- Neredeyim? ----------

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function NeredeyimGame({ onBack }: Back) {
  const [qs, setQs] = useState<typeof PLACES>([]);
  const [i, setI] = useState(0);
  const [clues, setClues] = useState(1);
  const [mark, setMark] = useState<{ lat: number; lng: number } | null>(null);
  const [res, setRes] = useState<{ pts: number; far: number }[]>([]);
  const { best, submit } = useBest("neredeyim");
  const start = () => {
    setQs(shuffled(PLACES, rnd).slice(0, 5));
    setI(0);
    setClues(1);
    setMark(null);
    setRes([]);
  };
  const q = qs[i];
  const r = res[i];
  const total = res.reduce((a, b) => a + b.pts, 0);
  return (
    <GameShell title="Neredeyim?" desc={qs.length ? undefined : "İpuçlarını oku, haritada yerini işaretle."} onBack={qs.length ? () => setQs([]) : onBack}>
      {!qs.length && (
        <StartCard art="pusula" lines={["Beş yer, her biri üç ipucu.", "Az ipucuyla ve yakın işaretle, çok puan al."]}>
          <Button onClick={start}>Başla</Button>
        </StartCard>
      )}
      {q && (
        <div className="space-y-3">
          <Card>
            <CardContent className="space-y-2 p-4">
              <ProgressPill current={i + 1} total={5} />
              {q.clues.slice(0, r ? 3 : clues).map((c) => (
                <p key={c} className="text-sm">{c}</p>
              ))}
              {!r && clues < 3 && (
                <Button size="sm" variant="outline" onClick={() => setClues(clues + 1)}>
                  İpucu daha aç (puan yüzde 20 azalır)
                </Button>
              )}
            </CardContent>
          </Card>
          <MapView
            key={i}
            className="h-80 w-full overflow-hidden rounded-2xl border"
            pickMode={!r}
            onPick={(lat, lng) => setMark({ lat, lng })}
            points={r && mark ? [{ id: "ben", ...mark, label: "Tahminin", art: "pin", color: "#2563a0", popup: "Tahminin" }, { id: "yer", lat: q.lat, lng: q.lng, label: q.name, art: "kalp", color: "#e11d48", popup: q.name }] : []}
          />
          {r ? (
            <div className="space-y-2 text-center">
              <p className="font-display text-xl font-bold">{q.name}</p>
              <p className="text-sm text-muted-foreground">{num(Math.round(r.far))} km uzaktaydın, {num(r.pts)} puan aldın.</p>
              <Button onClick={() => { setI(i + 1); setClues(1); setMark(null); }}>{i === 4 ? "Sonucu gör" : "Sonraki yer"}</Button>
            </div>
          ) : (
            <Button
              className="w-full"
              disabled={!mark}
              onClick={() => {
                const far = km(mark!, q);
                const pts = Math.round(1000 * Math.exp(-Math.max(0, far - 30) / 1500) * (1 - (clues - 1) * 0.2));
                const next = [...res, { pts, far }];
                setRes(next);
                if (next.length === 5) submit(next.reduce((a, b) => a + b.pts, 0));
              }}
            >
              {mark ? "Burası" : "Haritaya dokun"}
            </Button>
          )}
        </div>
      )}
      {qs.length > 0 && !q && (
        <EndCard art="dunya" title={`${num(total)} / 5.000`} onAgain={start}>
          En iyin: {num(best ?? 0)}
        </EndCard>
      )}
    </GameShell>
  );
}

// ---------- Müzik Quiz ----------

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (n: string) => 440 * 2 ** ((SEMI[n[0]] + (n[1] === "#" ? 1 : 0) + (Number(n.at(-1)) + 1) * 12 - 69) / 12);

function playTune(ctx: AudioContext, t: (typeof TUNES)[number]): () => void {
  const out = ctx.createGain();
  out.gain.value = 0.25;
  out.connect(ctx.destination);
  let at = ctx.currentTime + 0.05;
  for (const part of t.notes.split(" ")) {
    const [n, len] = part.split(":");
    const d = (Number(len) * 60) / t.bpm;
    if (n !== "R")
      for (const [mult, vol] of [[1, 1], [2, 0.3], [3, 0.12]]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = freq(n) * mult;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(vol, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, at + Math.max(0.15, d * 1.1));
        o.connect(g).connect(out);
        o.start(at);
        o.stop(at + Math.max(0.16, d * 1.1) + 0.02);
      }
    at += d;
  }
  return () => out.disconnect();
}

export function MuzikQuizGame({ onBack }: Back) {
  const [qs, setQs] = useState<{ t: (typeof TUNES)[number]; o: string[]; a: number }[]>([]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const ctx = useRef<AudioContext | null>(null);
  const stop = useRef<() => void>(() => {});
  const { best, submit } = useBest("muzik");
  useEffect(() => () => {
    stop.current();
    void ctx.current?.close();
  }, []);
  const play = (t: (typeof TUNES)[number]) => {
    stop.current();
    ctx.current ??= new AudioContext();
    void ctx.current.resume();
    stop.current = playTune(ctx.current, t);
  };
  const start = () => {
    const list = shuffled(TUNES, rnd).slice(0, 8).map((t) => {
      const o = shuffled([t.title, ...shuffled(TUNES.filter((x) => x !== t), rnd).slice(0, 3).map((x) => x.title)], rnd);
      return { t, o, a: o.indexOf(t.title) };
    });
    setQs(list);
    setI(0);
    setSel(null);
    setHits(0);
    play(list[0].t);
  };
  const q = qs[i];
  return (
    <GameShell title="Müzik Quiz" desc={qs.length ? undefined : "Ezgiyi dinle, adını bul. Sesini aç."} onBack={qs.length ? () => { stop.current(); setQs([]); } : onBack}>
      {!qs.length && (
        <StartCard art="nota" lines={["Sekiz ünlü ezgi.", "İstediğin kadar tekrar dinleyebilirsin."]}>
          <Button onClick={start}>Başla</Button>
        </StartCard>
      )}
      {q && (
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <ProgressPill current={i + 1} total={8} />
            <Button size="lg" variant="outline" className="mx-auto flex" onClick={() => play(q.t)}>
              <Play className="h-5 w-5" />
              Tekrar çal
            </Button>
            <Choices options={q.o} picked={sel} answer={q.a} onPick={(k) => { setSel(k); if (k === q.a) setHits(hits + 1); }} />
            {sel !== null && (
              <Button
                onClick={() => {
                  setSel(null);
                  setI(i + 1);
                  if (qs[i + 1]) play(qs[i + 1].t);
                  else {
                    stop.current();
                    submit(hits);
                  }
                }}
              >
                {i === 7 ? "Sonucu gör" : "Sonraki ezgi"}
              </Button>
            )}
          </CardContent>
        </Card>
      )}
      {qs.length > 0 && !q && (
        <EndCard art={hits >= 6 ? "kupa" : "nota"} title={`${hits} / 8 doğru`} onAgain={start}>
          En iyin: {best}
        </EndCard>
      )}
    </GameShell>
  );
}

// ---------- Kaç Doğumlu? ----------

export function KacDogumluGame({ onBack }: Back) {
  const [qs, setQs] = useState<[string, number][]>([]);
  const [i, setI] = useState(0);
  const [year, setYear] = useState(1980);
  const [pts, setPts] = useState<number[]>([]);
  const { best, submit } = useBest("dogum");
  const start = () => {
    setQs(shuffled(BIRTH_YEARS, rnd).slice(0, 8));
    setI(0);
    setYear(1980);
    setPts([]);
  };
  const q = qs[i];
  const shown = pts.length > i;
  const total = pts.reduce((a, b) => a + b, 0);
  return (
    <GameShell title="Kaç Doğumlu?" desc={qs.length ? undefined : "Ünlülerin doğum yılını tahmin et."} onBack={qs.length ? () => setQs([]) : onBack}>
      {!qs.length && (
        <StartCard art="pasta" lines={["Sekiz ünlü.", "Tam isabet 100 puan, her yıl farkı 10 puan götürür."]}>
          <Button onClick={start}>Başla</Button>
        </StartCard>
      )}
      {q && (
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <ProgressPill current={i + 1} total={8} />
            <p className="font-display text-2xl font-bold">{q[0]}</p>
            <p className="font-display text-5xl font-bold tabular-nums text-primary">{year}</p>
            <input type="range" min={1935} max={2010} value={year} disabled={shown} onChange={(e) => setYear(Number(e.target.value))} className="w-full accent-[var(--primary)]" aria-label="Doğum yılı" />
            <div className="flex justify-center gap-2">
              <Button variant="outline" size="sm" disabled={shown} onClick={() => setYear(year - 1)}>1 yıl geri</Button>
              <Button variant="outline" size="sm" disabled={shown} onClick={() => setYear(year + 1)}>1 yıl ileri</Button>
            </div>
            {shown ? (
              <>
                <p>
                  Doğum yılı <b>{q[1]}</b>, <b className="text-primary">+{pts[i]}</b> puan
                </p>
                <Button onClick={() => { setI(i + 1); setYear(1980); }}>{i === 7 ? "Sonucu gör" : "Sonraki"}</Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  const next = [...pts, Math.max(0, 100 - Math.abs(year - q[1]) * 10)];
                  setPts(next);
                  if (next.length === 8) submit(next.reduce((a, b) => a + b, 0));
                }}
              >
                Tahminim bu
              </Button>
            )}
          </CardContent>
        </Card>
      )}
      {qs.length > 0 && !q && (
        <EndCard art={total >= 500 ? "kupa" : "pasta"} title={`${total} / 800`} onAgain={start}>
          En iyin: {best}
        </EndCard>
      )}
    </GameShell>
  );
}

// ---------- Hangisi Daha? ----------

export function HangisiDahaGame({ onBack }: Back) {
  const [qs, setQs] = useState<{ q: string; unit: string; o: [string, number][]; a: number }[]>([]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const { best, submit } = useBest("hangisi");
  const start = () => {
    const seen = new Set<string>();
    const list: typeof qs = [];
    while (list.length < 15) {
      const c = pick(COMPARES, rnd);
      const o = shuffled(c.items, rnd).slice(0, 2);
      const key = o.map((x) => x[0]).sort().join();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ q: c.q, unit: c.unit, o, a: o[0][1] > o[1][1] ? 0 : 1 });
    }
    setQs(list);
    setI(0);
    setSel(null);
    setHits(0);
  };
  const q = qs[i];
  return (
    <GameShell title="Hangisi Daha?" desc={qs.length ? undefined : "Daha büyük, daha uzun, daha hızlı: birini seç."} onBack={qs.length ? () => setQs([]) : onBack}>
      {!qs.length && (
        <StartCard art="terazi" lines={["On beş ikili.", "Cevaptan sonra gerçek değerler açılır."]}>
          <Button onClick={start}>Başla</Button>
        </StartCard>
      )}
      {q && (
        <div className="space-y-4 text-center">
          <ProgressPill current={i + 1} total={15} />
          <p className="font-display text-xl font-bold">{q.q}</p>
          <div className="grid grid-cols-2 gap-3">
            {q.o.map(([name, v], k) => (
              <button
                key={name}
                type="button"
                disabled={sel !== null}
                onClick={() => { setSel(k); if (k === q.a) setHits(hits + 1); }}
                className={cn("flex min-h-32 flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-card p-3 font-semibold transition-colors enabled:hover:border-primary/50", sel !== null && k === q.a && "border-emerald-500 bg-emerald-500/10", sel === k && k !== q.a && "border-rose-500 bg-rose-500/10")}
              >
                {name}
                {sel !== null && <span className="text-xs font-normal text-muted-foreground">{q.unit === "yılında" ? `${v} ${q.unit}` : `${num(v)} ${q.unit}`}</span>}
              </button>
            ))}
          </div>
          {sel !== null && (
            <Button onClick={() => { setSel(null); setI(i + 1); if (i === 14) submit(hits); }}>{i === 14 ? "Sonucu gör" : "Sonraki"}</Button>
          )}
        </div>
      )}
      {qs.length > 0 && !q && (
        <EndCard art={hits >= 12 ? "kupa" : "terazi"} title={`${hits} / 15 doğru`} onAgain={start}>
          En iyin: {best}
        </EndCard>
      )}
    </GameShell>
  );
}

// ---------- Futbol ----------

export function FutbolGame({ onBack }: Back) {
  const [mode, setMode] = useState<"bilgi" | "takim" | null>(null);
  const [seed, setSeed] = useState(0);
  return (
    <GameShell title="Futbol Bilgisi" desc={mode ? undefined : "Kupalar, golcüler ve takımlar."} onBack={mode ? () => setMode(null) : onBack}>
      {!mode && (
        <StartCard art="top" lines={["Bilgi: on soru.", "Takımı bul: üç ipucu, az ipucuyla çok puan."]}>
          <Button onClick={() => setMode("bilgi")}>Bilgi yarışması</Button>
          <Button onClick={() => setMode("takim")}>Takımı bul</Button>
        </StartCard>
      )}
      {mode === "bilgi" && <FootballQuiz key={seed} again={() => setSeed(seed + 1)} />}
      {mode === "takim" && <ClubGuess key={seed} again={() => setSeed(seed + 1)} />}
    </GameShell>
  );
}

function FootballQuiz({ again }: { again: () => void }) {
  const [qs] = useState(() => shuffled(FOOTBALL_QUIZ, rnd).slice(0, 10));
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const q = qs[i];
  if (!q) return <EndCard art={hits >= 7 ? "kupa" : "top"} title={`${hits} / 10 doğru`} onAgain={again} />;
  return (
    <Card>
      <CardContent className="space-y-4 p-6 text-center">
        <ProgressPill current={i + 1} total={10} />
        <p className="font-display text-lg font-bold">{q.q}</p>
        <Choices options={q.options} picked={sel} answer={q.answer} onPick={(k) => { setSel(k); if (k === q.answer) setHits(hits + 1); }} />
        {sel !== null && <Button onClick={() => { setSel(null); setI(i + 1); }}>Devam</Button>}
      </CardContent>
    </Card>
  );
}

function ClubGuess({ again }: { again: () => void }) {
  const [qs] = useState(() =>
    shuffled(CLUB_CLUES, rnd).slice(0, 6).map((c) => ({ ...c, o: shuffled([c.club, ...shuffled(CLUB_CLUES.filter((x) => x !== c), rnd).slice(0, 3).map((x) => x.club)], rnd) }))
  );
  const [i, setI] = useState(0);
  const [clues, setClues] = useState(1);
  const [sel, setSel] = useState<number | null>(null);
  const [pts, setPts] = useState(0);
  const q = qs[i];
  if (!q) return <EndCard art={pts >= 12 ? "kupa" : "top"} title={`${pts} / 18 puan`} onAgain={again} />;
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div className="text-center"><ProgressPill current={i + 1} total={6} /></div>
        {q.clues.slice(0, sel === null ? clues : 3).map((c) => (
          <p key={c} className="rounded-xl bg-muted px-4 py-2.5 text-sm">{c}</p>
        ))}
        {sel === null && clues < 3 && <Button size="sm" variant="outline" onClick={() => setClues(clues + 1)}>Bir ipucu daha</Button>}
        <Choices options={q.o} picked={sel} answer={q.o.indexOf(q.club)} onPick={(k) => { setSel(k); if (q.o[k] === q.club) setPts(pts + 4 - clues); }} />
        {sel !== null && <Button className="w-full" onClick={() => { setSel(null); setClues(1); setI(i + 1); }}>Devam</Button>}
      </CardContent>
    </Card>
  );
}

// ---------- Harf Turu ----------

const ROUND_SECS = 300;

export function HarfTuruGame({ onBack }: Back) {
  const [g, setG] = useState<{ daily: boolean; qs: { l: string; q: string; a: string }[]; st: ("bos" | "dogru" | "yanlis")[]; i: number; left: number } | null>(null);
  const [text, setText] = useState("");
  const [last, setLast] = useState<string | null>(null);
  const { best, submit } = useBest("harf");
  const today = dayKeyOf(new Date());
  const start = (daily: boolean) => {
    const rng = daily ? rngOf(`harf-${today}`) : rnd;
    setG({ daily, qs: ROUND_LETTERS.map((l) => { const [q, a] = pick(LETTER_ROUND[l], rng); return { l, q, a }; }), st: ROUND_LETTERS.map(() => "bos"), i: 0, left: ROUND_SECS });
    setText("");
    setLast(null);
  };
  const over = !!g && (g.left <= 0 || !g.st.includes("bos"));
  const running = !!g && !over;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setG((x) => x && { ...x, left: Math.max(0, x.left - 1) }), 1000);
    return () => clearInterval(id);
  }, [running]);
  const hits = g?.st.filter((x) => x === "dogru").length ?? 0;
  const score = hits * 10 + (g && !g.st.includes("bos") ? Math.floor(g.left / 5) : 0);
  useEffect(() => {
    if (over) submit(score);
  }, [over, score, submit]);
  const nextFrom = (st: string[], i: number) => range(st.length).map((k) => (i + 1 + k) % st.length).find((k) => st[k] === "bos") ?? i;
  const spots = useMemo(() => ROUND_LETTERS.map((_, i) => {
    const a = (i / ROUND_LETTERS.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * 45, y: 50 + Math.sin(a) * 45 };
  }), []);

  if (!g)
    return (
      <GameShell title="Harf Turu" desc="Alfabeyi baştan sona dolaş, her harfe bir cevap." onBack={onBack}>
        <StartCard art="harf" lines={["28 harf, 5 dakika. Her doğru 10 puan.", "Pas geçtiğin harf turda geri gelir.", "Erken bitirirsen kalan süre puan olur."]}>
          <Button onClick={() => start(true)}>Bugünün turu</Button>
          <Button variant="outline" onClick={() => start(false)}>Rastgele tur</Button>
        </StartCard>
      </GameShell>
    );
  const q = g.qs[g.i];
  const answer = () => {
    if (!text.trim()) return;
    const ok = plain(text) === plain(q.a);
    const st = g.st.map((x, k) => (k === g.i ? (ok ? "dogru" : "yanlis") : x)) as typeof g.st;
    setLast(ok ? null : `${q.l}: ${q.a}`);
    setG({ ...g, st, i: nextFrom(st, g.i) });
    setText("");
  };
  return (
    <GameShell title="Harf Turu" onBack={() => setG(null)}>
      <div className="relative mx-auto aspect-square w-full max-w-sm">
        {g.qs.map((x, k) => (
          <span
            key={x.l}
            className={cn("absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold", g.st[k] === "dogru" ? "bg-emerald-600 text-white" : g.st[k] === "yanlis" ? "bg-rose-600 text-white" : "bg-muted", !over && k === g.i && "ring-2 ring-primary ring-offset-2 ring-offset-background")}
            style={{ left: `${spots[k].x}%`, top: `${spots[k].y}%` }}
          >
            {x.l}
          </span>
        ))}
        <div className="absolute inset-[15%] flex flex-col items-center justify-center gap-2 text-center">
          {over ? (
            <>
              <p className="font-display text-3xl font-bold">{score} puan</p>
              <p className="text-sm text-muted-foreground">{hits} doğru. En iyin: {best}</p>
              <Button onClick={() => start(false)}>Yeni tur</Button>
            </>
          ) : (
            <>
              <p className="text-sm tabular-nums text-muted-foreground">{Math.floor(g.left / 60)}:{String(g.left % 60).padStart(2, "0")}</p>
              <p className="font-display text-4xl font-bold text-primary">{q.l}</p>
              <p className="text-sm font-medium leading-snug">{q.q}</p>
            </>
          )}
        </div>
      </div>
      {!over && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); answer(); }}>
          <Input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={`${q.l} ile başlayan cevap`} aria-label="Cevap" autoComplete="off" />
          <Button type="submit">Cevapla</Button>
          <Button type="button" variant="outline" onClick={() => { setText(""); setG({ ...g, i: nextFrom(g.st, g.i) }); }}>Pas</Button>
        </form>
      )}
      {last && <p className="text-center text-sm text-muted-foreground">Doğrusu {last}</p>}
      {over && (
        <Card>
          <CardContent className="grid gap-1 p-4 text-sm sm:grid-cols-2">
            {g.qs.filter((_, k) => g.st[k] !== "dogru").map((x) => (
              <p key={x.l}><b>{x.a}</b>: <span className="text-muted-foreground">{x.q}</span></p>
            ))}
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}
