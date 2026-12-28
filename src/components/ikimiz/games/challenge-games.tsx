"use client";

// 5-4-3-2-1 Sevgili Challenge + Erkeklerin/Kadınların Bilemeyeceği Şeyler

import type { ArtName } from "@/lib/art/art";
import { Art } from "@/components/ikimiz/art/art";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Timer, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { CHALLENGE_MODES, KNOWLEDGE_WORLDS } from "@/lib/content/games-more";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- 5-4-3-2-1 Sevgili Challenge ----------

const SECONDS_PER_LEVEL = 12;

export function Challenge54321Game({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [modeId, setModeId] = useState<string | null>(null);
  const [level, setLevel] = useState(0); // 0..4 → 5,4,3,2,1
  const [turn, setTurn] = useState<"me" | "partner">("me");
  const [left, setLeft] = useState(SECONDS_PER_LEVEL);
  const [survived, setSurvived] = useState({ me: 0, partner: 0 });
  const [finished, setFinished] = useState(false);
  const leftRef = useRef(SECONDS_PER_LEVEL);

  const mode = CHALLENGE_MODES.find((m) => m.id === modeId);
  const counts = [5, 4, 3, 2, 1];
  const isMe = turn === "me";
  const name = isMe ? me?.name ?? "Sen" : partnerName();

  useEffect(() => {
    if (!modeId || finished) return;
    const t = setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 1);
      setLeft(leftRef.current);
    }, 1000);
    return () => clearInterval(t);
  }, [modeId, finished, level, turn]);

  function startLevel() {
    leftRef.current = SECONDS_PER_LEVEL;
    setLeft(SECONDS_PER_LEVEL);
  }

  function pickMode(id: string) {
    setModeId(id);
    setLevel(0);
    setTurn("me");
    setSurvived({ me: 0, partner: 0 });
    setFinished(false);
    startLevel();
  }

  function advance(didSurvive: boolean) {
    setSurvived((s) => ({ ...s, [isMe ? "me" : "partner"]: s[isMe ? "me" : "partner"] + (didSurvive ? 1 : 0) }));
    if (level + 1 >= counts.length) {
      setFinished(true);
      return;
    }
    setLevel(level + 1);
    setTurn((t) => (t === "me" ? "partner" : "me"));
    startLevel();
  }

  function reset() {
    setModeId(null);
  }

  if (!modeId || !mode) {
    return (
      <GameShell title="5-4-3-2-1 Sevgili Challenge" desc="TikTok'un viral çift oyunu: 5'ten 1'e sayalım, süre dolmadan söyleyen kazanır." onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {CHALLENGE_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => pickMode(m.id)}
              className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="text-3xl shrink-0"><Art name={m.art} /></div>
              <div className="min-w-0">
                <h3 className="font-semibold">{m.title}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{m.desc}</p>
              </div>
            </button>
          ))}
        </div>
        <Card className="mt-4 border-dashed">
          <CardContent className="p-4 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Nasıl oynanır?</p>
            <p>Her seviyede sıra sana gelirse süre içinde istenen şeyleri sesli say. Süre biterse &quot;takıldın&quot; sayılır — 5 turda en çok sayan kazanır!</p>
          </CardContent>
        </Card>
      </GameShell>
    );
  }

  const winner = survived.me === survived.partner ? null : survived.me > survived.partner ? "me" : "partner";

  return (
    <GameShell title={`5-4-3-2-1 · ${mode.title}`} onBack={reset}>
      {finished ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <Trophy className="h-10 w-10 mx-auto text-primary" />
            <p className="font-display text-3xl font-bold">
              {winner === null ? "Berabere!" : `${winner === "me" ? me?.name : partnerName()} kazandı!`}
            </p>
            <div className="flex justify-center gap-4 text-sm">
              <span className="rounded-full bg-muted px-4 py-1.5">
                {me?.name}: <strong>{survived.me}</strong>
              </span>
              <span className="rounded-full bg-muted px-4 py-1.5">
                {partnerName()}: <strong>{survived.partner}</strong>
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={() => pickMode(modeId)}>Tekrar Oyna</Button>
              <Button onClick={reset}>Mod Seç</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant="secondary">Tur {level + 1}/5</Badge>
            <Badge variant="outline">{isMe ? me?.name : partnerName()} konuşuyor</Badge>
          </div>

          <Card className={left <= 3 ? "border-rose-500/60" : ""}>
            <CardContent className="p-8 text-center space-y-4">
              <motion.p
                key={`${mode.id}-${level}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-display text-7xl font-bold text-primary"
              >
                {counts[level]}
              </motion.p>
              <p className="font-display text-lg sm:text-xl font-semibold">{mode.levels[level]}</p>
              <div className="flex items-center justify-center gap-2">
                <Timer className={`h-5 w-5 ${left <= 3 ? "text-rose-500" : "text-muted-foreground"}`} />
                <span className={`font-display text-3xl font-bold ${left <= 3 ? "text-rose-500" : ""}`}>{left}</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" className="h-16 flex-col gap-0.5" onClick={() => advance(true)}>
              <Check className="h-5 w-5" />
              <span className="font-semibold">Söyleyebildim!</span>
            </Button>
            <Button size="lg" variant="outline" className="h-16 flex-col gap-0.5" onClick={() => advance(false)}>
              <X className="h-5 w-5" />
              <span className="font-semibold">Takıldım</span>
            </Button>
          </div>

          <div className="flex justify-center gap-4 text-xs text-muted-foreground">
            <span>{me?.name}: {survived.me} tur</span>
            <span>{partnerName()}: {survived.partner} tur</span>
          </div>
        </div>
      )}
    </GameShell>
  );
}

// ---------- Erkeklerin/Kadınların Bilemeyeceği Şeyler ----------

export function BilmeceGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [worldId, setWorldId] = useState<string | null>(null);
  const [deck, setDeck] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"prep" | "pass" | "guess" | "done">("prep");
  const [knows, setKnows] = useState(0);
  const [swap, setSwap] = useState(false);

  const world = KNOWLEDGE_WORLDS.find((w) => w.id === worldId);
  // gösteren: dünya sahibi (örn. kadınlar dünyası → kadın taraf gösterir)
  // Erkekler dünyası seçilirse varsayılan: ben gösteririm; "Rolleri Değiştir" ile tersi
  const shower = swap ? partnerName() : me?.name ?? "Sen";
  const guesser = swap ? me?.name ?? "Sen" : partnerName();

  function pick(id: string, doSwap: boolean) {
    const w = KNOWLEDGE_WORLDS.find((x) => x.id === id);
    setWorldId(id);
    setDeck(shuffle(w?.items ?? []));
    setSwap(doSwap);
    setIdx(0);
    setKnows(0);
    setPhase("prep");
  }

  function start() {
    setPhase("guess");
  }

  function judge(knew: boolean) {
    if (knew) setKnows((k) => k + 1);
    if (idx + 1 >= deck.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
    }
  }

  function reset() {
    setWorldId(null);
  }

  if (!worldId || !world) {
    return (
      <GameShell title="Bilemeyeceği Şeyler" desc="TikTok trendi: kendi dünyandan bir şey göster, partnerin biliyor mu bakalım?" onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {KNOWLEDGE_WORLDS.map((w) => (
            <div key={w.id} className="space-y-2">
              <button
                onClick={() => pick(w.id, false)}
                className="w-full rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
              >
                <div className="text-3xl shrink-0"><Art name={w.art} /></div>
                <div className="min-w-0">
                  <h3 className="font-semibold">{w.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{w.desc}</p>
                  <Badge variant="secondary" className="mt-2">{w.items.length} madde</Badge>
                </div>
              </button>
              <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => pick(w.id, true)}>
                Roller ters: {partnerName()} gösterir, {me?.name} tahmin eder
              </Button>
            </div>
          ))}
        </div>
      </GameShell>
    );
  }

  const result: { art: ArtName; title: string; text: string } =
    knows >= deck.length * 0.7
      ? { art: "kupa", title: "Uzman Seviyesi", text: `${guesser} dünyayı neredeyse biliyor, imkan!` }
      : knows >= deck.length * 0.4
        ? { art: "yuz-mutlu", title: "Fena Değil", text: "Bir kısmını biliyor; kalanına haftada bir ders verilir." }
        : { art: "yuz-stresli", title: "Sıfır Çekiyor", text: "Hiç bilmiyor! Bu dünyaya giriş dersi lütfen." };

  return (
    <GameShell title={`Bilemeyeceği Şeyler · ${world.title}`} onBack={reset}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name={result.art} /></div>
            <p className="font-display text-3xl font-bold">{result.title}</p>
            <p className="font-display text-2xl font-bold text-primary">
              {knows}/{deck.length}
            </p>
            <p className="text-sm text-muted-foreground">{result.text}</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={() => pick(worldId, !swap)}>Roller Değişsin</Button>
              <Button onClick={reset}>Dünya Seç</Button>
            </div>
          </CardContent>
        </Card>
      ) : phase === "prep" ? (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Roller</p>
            <div className="flex flex-wrap justify-center gap-3 text-sm">
              <span className="rounded-full bg-primary/10 text-primary px-4 py-1.5 font-semibold">Gösteren: {shower}</span>
              <span className="rounded-full bg-muted px-4 py-1.5">Tahminci: {guesser}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {shower} sıradaki maddeyi okur, {guesser} sesli açıklamaya çalışır. {shower} &quot;bildi / bilemedi&quot; kararını verir.
            </p>
            <Button size="lg" onClick={start}>Başla</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant="secondary">{idx + 1}/{deck.length}</Badge>
            <Badge variant="outline"><Check className="h-3 w-3 mr-1" />{knows} bildi</Badge>
          </div>
          <Card>
            <CardContent className="p-8 text-center min-h-32 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground"><Art name={world.art} /> {shower} okur</p>
              <motion.p key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-display text-lg sm:text-xl font-semibold leading-relaxed">
                {deck[idx]}
              </motion.p>
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" className="h-16 flex-col gap-0.5" onClick={() => judge(true)}>
              <Check className="h-5 w-5" />
              <span className="font-semibold">Bildi!</span>
            </Button>
            <Button size="lg" variant="outline" className="h-16 flex-col gap-0.5" onClick={() => judge(false)}>
              <X className="h-5 w-5" />
              <span className="font-semibold">Bilemedi</span>
            </Button>
          </div>
        </div>
      )}
    </GameShell>
  );
}
