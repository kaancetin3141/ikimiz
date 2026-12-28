"use client";

// Cevabını Tahmin Et: Hedef kişi gerçek cevabını gizlice seçer,
// partneri tahmin eder. Sonunda uyum yüzdesi çıkar. (Date Point: Hangisini Seçer?)

import { Art } from "@/components/ikimiz/art/art";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { GUESS_PACKS, GUESS_QUESTIONS } from "@/lib/content/games-more";

type Phase = "pick" | "me" | "pass" | "partner" | "reveal" | "done";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TahminOyunu({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [packId, setPackId] = useState<string | null>(null);
  const [deck, setDeck] = useState<typeof GUESS_QUESTIONS>([]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("pick");
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [swapped, setSwapped] = useState(false); // ben cevap veririm / partner cevap verir

  const pack = GUESS_PACKS.find((p) => p.id === packId);

  function pickPack(id: string) {
    setPackId(id);
    setDeck(shuffle(GUESS_QUESTIONS.filter((q) => q.pack === id)));
    setIdx(0);
    setMine(null);
    setTheirs(null);
    setHits(0);
    setSwapped(false);
    setPhase("me");
  }

  function reset() {
    setPhase("pick");
    setPackId(null);
  }

  const item = deck[idx];
  const answerer = swapped ? partnerName() : me?.name ?? "Sen";
  const guesser = swapped ? me?.name ?? "Sen" : partnerName();

  function pickReal(i: number) {
    setMine(i);
    setPhase("pass");
  }

  function guessPick(i: number) {
    setTheirs(i);
    if (mine === i) setHits((h) => h + 1);
    setPhase("reveal");
  }

  function next() {
    if (idx + 1 >= deck.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setMine(null);
      setTheirs(null);
      setPhase("me");
    }
  }

  if (phase === "pick" || !pack) {
    return (
      <GameShell title="Cevabını Tahmin Et" desc="Bir soruya gerçek cevabını gizlice seç; partnerin seni ne kadar tanıyor bakalım." onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {GUESS_PACKS.map((p) => {
            const count = GUESS_QUESTIONS.filter((q) => q.pack === p.id).length;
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
                  <Badge variant="secondary" className="mt-2">{count} soru</Badge>
                </div>
              </button>
            );
          })}
        </div>
      </GameShell>
    );
  }

  const agreement = deck.length > 0 ? Math.round((hits / deck.length) * 100) : 0;

  return (
    <GameShell title={`Cevabını Tahmin Et · ${pack.title}`} onBack={reset}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <Percent className="h-8 w-8 mx-auto text-primary" />
            <p className="font-display text-4xl font-bold">{agreement}%</p>
            <p className="text-sm text-muted-foreground">
              {guesser}, {answerer}'i {hits}/{deck.length} soruda doğru bildi
            </p>
            <p className="text-xs text-muted-foreground">
              {agreement >= 80
                ? "Seni tanıyor, resmen beynini okuyor!"
                : agreement >= 50
                  ? "Yarı yarıya: bazı cevapların hâlâ sır dolu."
                  : "Tanışma turu bitti, sohbet listesi hazır!"}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={() => { setSwapped((s) => !s); setIdx(0); setMine(null); setTheirs(null); setHits(0); setPhase("me"); }}>
                Roller Değişsin
              </Button>
              <Button onClick={reset}>Paket Seç</Button>
            </div>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={guesser} hint="Gerçek cevabını göstermeden geç..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={deck.length} />
            <Badge variant="outline">
              {phase === "me" ? `Cevap veren: ${answerer}` : `Tahmin eden: ${guesser}`}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-6 sm:p-8 text-center min-h-24 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground"><Art name={pack.art} /> Soru</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-display text-lg sm:text-xl font-semibold leading-relaxed"
                >
                  {item.question}
                </motion.p>
              </AnimatePresence>
            </CardContent>
          </Card>

          {(phase === "me" || phase === "partner") && (
            <div className="grid gap-2">
              {item.options.map((opt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  className="justify-start h-12"
                  onClick={() => (phase === "me" ? pickReal(i) : guessPick(i))}
                >
                  <span className="mr-2 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{i + 1}</span>
                  {opt}
                </Button>
              ))}
            </div>
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={mine === theirs ? "border-emerald-600/40" : "border-amber-500/50"}>
                <CardContent className="p-5 text-center space-y-2">
                  <p className="text-3xl"><Art name={mine === theirs ? "hedef" : "yuz-utangac"} /></p>
                  <p className="font-semibold">
                    {mine === theirs ? "Tam isabet!" : "Yanlış tahmin!"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Doğru cevap: <strong className="text-foreground">{item.options[mine ?? 0]}</strong>
                    {mine !== theirs && (
                      <>
                        <br />
                        {guesser} şunu seçti: {item.options[theirs ?? 0]}
                      </>
                    )}
                  </p>
                </CardContent>
              </Card>
              <Button className="w-full" size="lg" onClick={next}>Sıradaki Soru</Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}
