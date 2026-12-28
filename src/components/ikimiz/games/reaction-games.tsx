"use client";

// Tepki puanlama motoru: Sinir Krizi mi? Biter mi?, Kaç Kızarsın?, Utanır mısın?,
// Aldatmak mı? Değil mi? — ortak akış:
// paket seç (varsa) → sen puanla → telefonu geç → partner puanlasın → karşılaştır.

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import type { ToleranceItem, TolerancePackDef } from "@/lib/content/types";
import type { LucideIcon } from "lucide-react";

type Phase = "me" | "pass" | "partner" | "reveal" | "done";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface RateChoice {
  key: string;
  label: string;
  sub: string;
  value: number;
  icon: LucideIcon;
  className: string; // renk sınıfı
}

interface RatingCompareConfig {
  title: string;
  desc: string;
  intro: string;
  options?: RateChoice[];
  slider?: { label: string };
  items: ToleranceItem[];
  packs?: TolerancePackDef[];
  artSame: ArtName;
  artDiff: ArtName;
  scoreLabel: string;
  verdicts: { min: number; text: string }[];
}

function pickVerdict(avg: number, verdicts: { min: number; text: string }[]): string {
  for (const v of verdicts) {
    if (avg >= v.min) return v.text;
  }
  return verdicts[verdicts.length - 1]?.text ?? "";
}

export function RatingCompareGame({
  config,
  onBack,
}: {
  config: RatingCompareConfig;
  onBack: () => void;
}) {
  const { me, partnerName } = useIkimizStore();
  const [packId, setPackId] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("me");
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);
  const [mineChoice, setMineChoice] = useState<string | null>(null);
  const [theirsChoice, setTheirsChoice] = useState<string | null>(null);
  const [matches, setMatches] = useState(0);
  const [scores, setScores] = useState<number[]>([]);

  const packs = config.packs;

  // Paket yoksa tüm içerikle hemen başla; paket varsa seçim ekranından sonra dolsun
  const [deck, setDeck] = useState<ToleranceItem[]>(() => (packs ? [] : shuffle(config.items)));

  function pickPack(id: string) {
    setPackId(id);
    setDeck(shuffle(config.items.filter((i) => !i.pack || i.pack === id)));
    setIdx(0);
    setPhase("me");
    setMine(null);
    setTheirs(null);
    setMineChoice(null);
    setTheirsChoice(null);
    setMatches(0);
    setScores([]);
  }

  function restart() {
    setDeck(shuffle(packs && packId ? config.items.filter((i) => i.pack === packId) : config.items));
    setIdx(0);
    setPhase("me");
    setMine(null);
    setTheirs(null);
    setMineChoice(null);
    setTheirsChoice(null);
    setMatches(0);
    setScores([]);
  }

  function reset() {
    if (packs) {
      setPackId(null);
      setDeck([]);
    } else {
      onBack();
    }
  }

  const item = deck[idx];

  function chooseMine(value: number, key: string | null) {
    setMine(value);
    setMineChoice(key);
    setPhase("pass");
  }

  function chooseTheirs(value: number, key: string | null) {
    setTheirs(value);
    setTheirsChoice(key);
    if (mine !== null) {
      if (mine === value) setMatches((c) => c + 1);
      setScores((s) => [...s, (mine + value) / 2]);
    }
    setPhase("reveal");
  }

  function next() {
    if (idx + 1 >= deck.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setMine(null);
      setTheirs(null);
      setMineChoice(null);
      setTheirsChoice(null);
      setPhase("me");
    }
  }

  const avg = scores.length > 0 ? scores.reduce((s, a) => s + a, 0) / scores.length : null;

  // Paket seçim ekranı
  if (packs && !packId) {
    return (
      <GameShell title={config.title} desc={config.desc} onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {packs.map((p) => {
            const count = config.items.filter((i) => i.pack === p.id).length;
            return (
              <button
                key={p.id}
                onClick={() => pickPack(p.id)}
                className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
              >
                <div className="text-3xl shrink-0"><Art name={p.art} /></div>
                <div className="min-w-0">
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{p.desc}</p>
                  <Badge variant="secondary" className="mt-2">{count} durum</Badge>
                </div>
              </button>
            );
          })}
        </div>
      </GameShell>
    );
  }

  if (!item) return null;

  const same = mine !== null && mine === theirs;

  return (
    <GameShell
      title={packs && packId ? `${config.title} · ${packs.find((p) => p.id === packId)?.title}` : config.title}
      onBack={reset}
    >
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name={matches === deck.length ? "tokalasma" : "simsek"} /></div>
            <p className="font-display text-3xl font-bold">{matches}/{deck.length}</p>
            <p className="text-sm text-muted-foreground">durumda aynı puanı verdiniz</p>
            {avg !== null && (
              <>
                <p className="font-display text-2xl font-bold text-primary pt-2">
                  {Math.round(avg)} <span className="text-sm font-normal text-muted-foreground">/ 100</span>
                </p>
                <p className="text-xs text-muted-foreground">{config.scoreLabel}: {pickVerdict(avg, config.verdicts)}</p>
              </>
            )}
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={restart}>
                Baştan Oyna
              </Button>
              {packs && <Button onClick={reset}>Başka Paket</Button>}
            </div>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} hint="Puanını göstermeden geç..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={deck.length} />
            <Badge variant="outline">
              {phase === "me" ? `Sıra: ${me?.name}` : phase === "partner" ? `Sıra: ${partnerName()}` : "Sonuç"}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-8 sm:p-10 text-center min-h-36 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{config.intro}</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-display text-lg sm:text-xl font-semibold leading-relaxed"
                >
                  &ldquo;{item.text}&rdquo;
                </motion.p>
              </AnimatePresence>
            </CardContent>
          </Card>

          {config.options ? (
            (phase === "me" || phase === "partner") && (
              <div className={`grid gap-3 ${config.options.length === 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}`}>
                {config.options.map((o) => {
                  const Icon = o.icon;
                  return (
                    <Button
                      key={o.key}
                      size="lg"
                      variant="outline"
                      className={`h-auto py-4 flex-col gap-1 ${o.className}`}
                      onClick={() =>
                        phase === "me" ? chooseMine(o.value, o.key) : chooseTheirs(o.value, o.key)
                      }
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-semibold">{o.label}</span>
                      <span className="text-[10px] font-normal text-muted-foreground">{o.sub}</span>
                    </Button>
                  );
                })}
              </div>
            )
          ) : (
            (phase === "me" || phase === "partner") && (
              <Card>
                <CardContent className="p-5 space-y-4">
                  <p className="text-sm font-medium text-center">{config.slider?.label}</p>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[phase === "me" ? (mine ?? 50) : (theirs ?? 50)]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={(v) =>
                        phase === "me" ? setMine(v[0] ?? 50) : setTheirs(v[0] ?? 50)
                      }
                    />
                    <span className="font-display text-3xl font-bold w-14 text-center">
                      {phase === "me" ? mine ?? 50 : theirs ?? 50}
                    </span>
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() =>
                      phase === "me"
                        ? chooseMine(mine ?? 50, null)
                        : chooseTheirs(theirs ?? 50, null)
                    }
                  >
                    {phase === "me" ? "Kaydettim, Geç" : "Karşılaştır"}
                  </Button>
                </CardContent>
              </Card>
            )
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={same ? "border-emerald-600/40" : "border-amber-500/50"}>
                <CardContent className="p-5 text-center space-y-3">
                  <p className="text-3xl">{same ? config.artSame : config.artDiff}</p>
                  <p className="font-semibold">{same ? "Aynı puanı verdiniz!" : "Puanlar farklı!"}</p>
                  <div className="flex justify-center gap-3 text-sm flex-wrap">
                    <span className="rounded-full bg-muted px-3 py-1">
                      {me?.name}: <strong>
                        {config.options && mineChoice
                          ? config.options.find((o) => o.key === mineChoice)?.label
                          : mine}
                      </strong>
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1">
                      {partnerName()}: <strong>
                        {config.options && theirsChoice
                          ? config.options.find((o) => o.key === theirsChoice)?.label
                          : theirs}
                      </strong>
                    </span>
                    <span className="rounded-full bg-primary/10 text-primary px-3 py-1 font-semibold">
                      Ortalama {(((mine ?? 0) + (theirs ?? 0)) / 2).toFixed(0)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {pickVerdict(((mine ?? 0) + (theirs ?? 0)) / 2, config.verdicts)}
                  </p>
                </CardContent>
              </Card>
              <Button className="w-full" size="lg" onClick={next}>
                Sıradaki Durum
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}
