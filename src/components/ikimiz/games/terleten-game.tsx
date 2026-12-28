"use client";

// Terleten Sorular: Biri soruyu sesli cevaplar, diğeri terletme puanı verir.
// Sonunda "ter profili" çıkar.

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { SORU_DECKS } from "@/lib/content/games-extra";
import { SWEAT_RATING_LABELS, type SweatRating } from "@/lib/content/types";

type Phase = "me" | "pass" | "partner" | "reveal" | "done";

const RATE_KEYS: SweatRating[] = ["rahat", "terledi", "sirilsiklam"];

function profile(total: number, count: number): { art: ArtName; title: string; text: string } {
  const avg = count > 0 ? total / count : 0;
  if (avg < 0.4) return { art: "yuz-gozluk", title: "Buz Gibi", text: "Hiçbir soru terini dökemiyor. Buzdan adam/bayan sensin!" };
  if (avg < 0.9) return { art: "yuz-mutlu", title: "Damla Damla", text: "Ortalama bir terletme seviyesi. Zor soruları raconla geçiyorsun." };
  if (avg < 1.4) return { art: "yuz-ter", title: "Terli Tarak", text: "Oldukça terledin! Partnerin tuhaflarını iyi biliyor." };
  return { art: "damla", title: "Su Deposu", text: "Tam ter somonları! Bu sorular seni tamamen bitirdi." };
}

export function TerletenGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const questions = useMemo(
    () => SORU_DECKS.find((d) => d.id === "terleten")?.questions ?? [],
    []
  );
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("me");
  const [rating, setRating] = useState<SweatRating | null>(null);
  const [total, setTotal] = useState(0);
  const [swapped, setSwapped] = useState(false);

  const answerer = swapped ? partnerName() : me?.name ?? "Sen";
  const rater = swapped ? me?.name ?? "Sen" : partnerName();

  function submit(r: SweatRating) {
    setRating(r);
    setTotal((t) => t + SWEAT_RATING_LABELS[r].value);
    setPhase("reveal");
  }

  function next() {
    if (idx + 1 >= questions.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setRating(null);
      setPhase("me");
    }
  }

  function restart(swap: boolean) {
    setSwapped(swap);
    setIdx(0);
    setRating(null);
    setTotal(0);
    setPhase("me");
  }

  const prof = profile(total, idx + 1);

  return (
    <GameShell
      title="Terleten Sorular"
      desc={`${answerer} cevaplar, ${rater} terletme puanı verir.`}
      onBack={onBack}
    >
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name={prof.art} /></div>
            <p className="font-display text-3xl font-bold">{prof.title}</p>
            <p className="font-display text-2xl font-bold text-primary">
              {total} <span className="text-sm font-normal text-muted-foreground">terletme puanı</span>
            </p>
            <p className="text-sm text-muted-foreground">{prof.text}</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button variant="outline" onClick={() => restart(!swapped)}>
                <ArrowLeftRight className="h-4 w-4" />
                Roller Değişsin
              </Button>
              <Button onClick={() => restart(swapped)}>Baştan Oyna</Button>
            </div>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={rater} hint="Cevabı sesli verildi; şimdi terletme puanı zamanı..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={questions.length} />
            <Badge variant="outline">
              <Droplets className="h-3 w-3 mr-1" />
              {total} puan
            </Badge>
          </div>

          <Card>
            <CardContent className="p-3.5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                {answerer.charAt(0)}
              </div>
              <p className="text-sm">
                <span className="font-semibold">{answerer}</span>
                <span className="text-muted-foreground"> — soruyu sesli oku ve dürüstçe cevapla</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-8 sm:p-10 text-center min-h-36 flex flex-col items-center justify-center gap-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Soru</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-display text-lg sm:text-xl font-semibold leading-relaxed"
                >
                  {questions[idx]}
                </motion.p>
              </AnimatePresence>
            </CardContent>
          </Card>

          {phase === "me" && (
            <Button className="w-full" size="lg" onClick={() => setPhase("pass")}>
              Cevabı Verdim, Puanı Sor
            </Button>
          )}

          {phase === "partner" && (
            <Card>
              <CardContent className="p-5 space-y-3">
                <p className="text-sm font-medium text-center">{rater}, cevabı dinledin — kaç terletme puanı veriyorsun?</p>
                <div className="grid grid-cols-3 gap-2">
                  {RATE_KEYS.map((k) => (
                    <Button key={k} variant="outline" className="h-20 flex-col gap-1" onClick={() => submit(k)}>
                      <span className="text-2xl"><Art name={SWEAT_RATING_LABELS[k].art} /></span>
                      <span className="text-xs font-semibold">{SWEAT_RATING_LABELS[k].label}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {phase === "reveal" && rating && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={rating === "sirilsiklam" ? "border-rose-500/50" : rating === "terledi" ? "border-amber-500/50" : "border-emerald-600/40"}>
                <CardContent className="p-5 text-center space-y-2">
                  <p className="text-4xl"><Art name={SWEAT_RATING_LABELS[rating].art} /></p>
                  <p className="font-semibold">{rater}: {SWEAT_RATING_LABELS[rating].label}</p>
                  <p className="text-xs text-muted-foreground">
                    {rating === "rahat"
                      ? "Soruya soğukkanlılıkla saldırmışsın."
                      : rating === "terledi"
                        ? "Alnında hafif damgalar var..."
                        : "Bu soruyu tamamen bitirdi, sırılsıklam!"}
                  </p>
                </CardContent>
              </Card>
              <Button className="w-full" size="lg" onClick={next}>
                Sıradaki Soru
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}
