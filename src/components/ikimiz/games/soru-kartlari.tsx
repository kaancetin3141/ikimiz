"use client";

// Soru Kartları: sırayla çekilen soru kartları

import { Art } from "@/components/ikimiz/art/art";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, ChevronRight, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { SORU_DECKS } from "@/lib/content/games-extra";
import { EXTRA_DECKS } from "@/lib/content/party-content";

const DECKS = [...SORU_DECKS, ...EXTRA_DECKS];

export function SoruKartlariGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [deckId, setDeckId] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [turn, setTurn] = useState<"me" | "partner">("me");
  const [finished, setFinished] = useState(false);

  const deck = useMemo(() => DECKS.find((d) => d.id === deckId), [deckId]);

  function pickDeck(id: string) {
    setDeckId(id);
    setIdx(0);
    setTurn("me");
    setFinished(false);
  }

  function next() {
    if (!deck) return;
    if (idx + 1 >= deck.questions.length) {
      setFinished(true);
    } else {
      setIdx(idx + 1);
      setTurn((t) => (t === "me" ? "partner" : "me"));
    }
  }

  if (!deckId) {
    return (
      <GameShell title="Soru Kartları" desc="Bir deste seç; sırayla çekin, dürüstçe cevaplayın. Kaçmak isteyen ceza çeker!" onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-2">
          {DECKS.map((d) => (
            <button
              key={d.id}
              onClick={() => pickDeck(d.id)}
              className="rounded-2xl border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="text-3xl shrink-0"><Art name={d.art} /></div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{d.title}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{d.desc}</p>
                <Badge variant="secondary" className="mt-2">{d.questions.length} kart</Badge>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  const turnName = turn === "me" ? me?.name ?? "Sen" : partnerName();

  return (
    <GameShell title={`Soru Kartları · ${deck?.title ?? ""}`} onBack={() => setDeckId(null)}>
      {finished || !deck ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <Layers className="h-8 w-8 mx-auto text-primary" />
            <p className="font-display text-2xl font-bold">Deste bitti!</p>
            <p className="text-sm text-muted-foreground">{deck?.questions.length} sorunun hepsi cevaplandı.</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button variant="outline" onClick={() => deck && pickDeck(deck.id)}>
                Deste Yeniden
              </Button>
              <Button onClick={() => setDeckId(null)}>Deste Seç</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={deck.questions.length} />
            <Button variant="outline" size="sm" onClick={() => setTurn((t) => (t === "me" ? "partner" : "me"))}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Sırayı Değiştir
            </Button>
          </div>

          <Card>
            <CardContent className="p-3.5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                {turnName.charAt(0)}
              </div>
              <p className="text-sm">
                Sıra: <span className="font-semibold">{turnName}</span>
                <span className="text-muted-foreground"> — kartı yüksek sesle oku ve cevapla</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-8 sm:p-10 text-center min-h-36 flex flex-col items-center justify-center">
              <p className="text-3xl mb-3"><Art name={deck.art} /></p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-display text-lg sm:text-xl font-semibold leading-relaxed"
                >
                  {deck.questions[idx]}
                </motion.p>
              </AnimatePresence>
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" onClick={next}>
            Sıradaki Kart
          </Button>
        </div>
      )}
    </GameShell>
  );
}
