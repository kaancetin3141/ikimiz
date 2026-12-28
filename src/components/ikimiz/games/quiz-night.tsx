"use client";

// Bilgi Yarışması (Quiz Night): Aynı soruları sırayla ikiniz cevaplarsınız,
// her soruda ikinizin cevabı karşılaştırılır. En çok doğru bilen kazanır.

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { TRIVIA_CATEGORIES } from "@/lib/content/games-more";

type Phase = "pick" | "me" | "pass" | "partner" | "reveal" | "done";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface Deck {
  catTitle: string;
  catArt: ArtName;
  questions: { q: string; options: string[]; answer: number }[];
}

export function QuizNightGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [phase, setPhase] = useState<Phase>("pick");
  const [deck, setDeck] = useState<Deck | null>(null);
  const [idx, setIdx] = useState(0);
  const [mine, setMine] = useState<number | null>(null);
  const [theirs, setTheirs] = useState<number | null>(null);
  const [score, setScore] = useState({ me: 0, partner: 0 });

  function pickCategory(id: string) {
    const cat = TRIVIA_CATEGORIES.find((c) => c.id === id);
    if (!cat) return;
    setDeck({ catTitle: cat.title, catArt: cat.art, questions: shuffle(cat.questions) });
    setIdx(0);
    setMine(null);
    setTheirs(null);
    setScore({ me: 0, partner: 0 });
    setPhase("me");
  }

  function reset() {
    setPhase("pick");
    setDeck(null);
  }

  const item = deck?.questions[idx];

  function answerMine(i: number) {
    setMine(i);
    setPhase("pass");
  }

  function answerTheirs(i: number) {
    setTheirs(i);
    const correctM = mine === item?.answer;
    const correctT = i === item?.answer;
    if (correctM) setScore((s) => ({ ...s, me: s.me + 1 }));
    if (correctT) setScore((s) => ({ ...s, partner: s.partner + 1 }));
    setPhase("reveal");
  }

  function next() {
    if (idx + 1 >= (deck?.questions.length ?? 0)) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setMine(null);
      setTheirs(null);
      setPhase("me");
    }
  }

  if (phase === "pick" || !deck || !item) {
    return (
      <GameShell title="Bilgi Yarışması" desc="Aynı sorulara ikiniz de cevap verin; en çok doğru bilen kazansın." onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {TRIVIA_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => pickCategory(c.id)}
              className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="text-3xl shrink-0"><Art name={c.art} /></div>
              <div className="min-w-0">
                <h3 className="font-semibold">{c.title}</h3>
                <Badge variant="secondary" className="mt-2">{c.questions.length} soru</Badge>
              </div>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  const winner = score.me === score.partner ? null : score.me > score.partner ? "me" : "partner";

  return (
    <GameShell title={`Bilgi Yarışması · ${deck.catTitle}`} onBack={reset}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <Trophy className="h-10 w-10 mx-auto text-primary" />
            <p className="font-display text-3xl font-bold">
              {winner === null ? "Berabere!" : `${winner === "me" ? me?.name : partnerName()} kazandı!`}
            </p>
            <div className="flex justify-center gap-4 text-sm">
              <span className="rounded-full bg-muted px-4 py-1.5">{me?.name}: <strong>{score.me}</strong></span>
              <span className="rounded-full bg-muted px-4 py-1.5">{partnerName()}: <strong>{score.partner}</strong></span>
            </div>
            <Button className="mt-2" onClick={reset}>Başka Kategori</Button>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} hint="Cevabını görmesin..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={deck.questions.length} />
            <Badge variant="outline">
              {phase === "me" ? `Sıra: ${me?.name}` : phase === "partner" ? `Sıra: ${partnerName()}` : "Sonuç"}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-6 sm:p-8 text-center min-h-24 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Soru</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-display text-lg sm:text-xl font-semibold leading-relaxed"
                >
                  {item.q}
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
                  onClick={() => (phase === "me" ? answerMine(i) : answerTheirs(i))}
                >
                  <span className="mr-2 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{i + 1}</span>
                  {opt}
                </Button>
              ))}
            </div>
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className="border-primary/40">
                <CardContent className="p-5 space-y-3">
                  <p className="text-center text-sm font-semibold">
                    Doğru cevap: <span className="text-primary">{item.options[item.answer]}</span>
                  </p>
                  <div className="grid gap-2 text-sm">
                    <div className={`flex justify-between rounded-xl px-3 py-2 ${mine === item.answer ? "bg-emerald-500/10" : "bg-rose-500/10"}`}>
                      <span>{me?.name}: {item.options[mine ?? 0]}</span>
                      <strong>{mine === item.answer ? "+1" : "0"}</strong>
                    </div>
                    <div className={`flex justify-between rounded-xl px-3 py-2 ${theirs === item.answer ? "bg-emerald-500/10" : "bg-rose-500/10"}`}>
                      <span>{partnerName()}: {item.options[theirs ?? 0]}</span>
                      <strong>{theirs === item.answer ? "+1" : "0"}</strong>
                    </div>
                  </div>
                  <div className="flex justify-center gap-3 text-xs text-muted-foreground">
                    <span>{me?.name}: {score.me}</span>
                    <span>{partnerName()}: {score.partner}</span>
                  </div>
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
