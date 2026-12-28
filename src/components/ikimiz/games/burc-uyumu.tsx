"use client";

// Burç Uyumu: İki burç seçilir; element uyumu + skor tablosuyla sonuç gösterilir.

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useState } from "react";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameShell } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { ZODIAC_SIGNS, zodiacScore } from "@/lib/content/games-more";

function verdict(score: number): { art: ArtName; title: string; text: string } {
  if (score >= 90) return { art: "kalpler", title: "Efsane Eşleşme", text: "Kozmos sizin için yazılmış! Bu kadar uyum nadir bulunur." };
  if (score >= 80) return { art: "kalp", title: "Yüksek Uyum", text: "Aranızda güçlü bir kimya var; enerjiler birbirini besliyor." };
  if (score >= 70) return { art: "parilti", title: "İyi Uyum", text: "Farklılıklarınız birbirini tamamlıyor; sağlam bir ikili." };
  if (score >= 60) return { art: "filiz", title: "Geliştirilebilir", text: "Sabır ve iletişimle bu ilişki çiçek açar." };
  return { art: "simsek", title: "Zorlu İkili", text: "Kıvılcım bol ama trafik de öyle. Konuşarak aşılır!" };
}

const ELEMENT_TEXT: Record<string, string> = {
  ates: "Ateş burcu: tutkulu, harekete açık, hızlı sever hızlı kavga eder.",
  toprak: "Toprak burcu: güvenli, sabırlı, somut jestlerle sever.",
  hava: "Hava burcu: sohbetle sever, zihinsel uyum ister.",
  su: "Su burcu: duygusal derinlik, empati ve samimiyet ister.",
};

export function BurcUyumuGame({ onBack }: { onBack: () => void }) {
  const { partnerName } = useIkimizStore();
  const [mine, setMine] = useState<string | null>(null);
  const [theirs, setTheirs] = useState<string | null>(null);
  const [picking, setPicking] = useState<"mine" | "theirs">("mine");

  const signA = ZODIAC_SIGNS.find((s) => s.id === mine);
  const signB = ZODIAC_SIGNS.find((s) => s.id === theirs);
  const done = !!signA && !!signB;
  const score = done ? zodiacScore(mine!, theirs!) : 0;
  const v = verdict(score);

  function reset() {
    setMine(null);
    setTheirs(null);
    setPicking("mine");
  }

  function choose(id: string) {
    if (picking === "mine") {
      setMine(id);
      setPicking("theirs");
    } else {
      setTheirs(id);
    }
  }

  return (
    <GameShell title="Burç Uyumu" desc="İkinizin burcunu seçin; element uyumu + skor tablosuyla sonucu görün." onBack={onBack}>
      {!done ? (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Badge variant={picking === "mine" ? "default" : "outline"}>1. Burç (Sen)</Badge>
            <Heart className="h-4 w-4 text-primary" />
            <Badge variant={picking === "theirs" ? "default" : "outline"}>2. Burç ({partnerName()})</Badge>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {ZODIAC_SIGNS.map((s) => {
              const isMine = mine === s.id;
              const isTheirs = theirs === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => choose(s.id)}
                  className={`rounded-xl border p-3 text-center transition-all hover:-translate-y-0.5 hover:border-primary/50 ${
                    isMine ? "border-primary bg-primary/10" : isTheirs ? "border-primary/60 bg-primary/5" : "bg-card"
                  }`}
                >
                  <div className="text-2xl"><Art name={s.art} /></div>
                  <div className="text-xs font-semibold mt-1">{s.name}</div>
                  {isMine && <div className="text-[10px] text-primary mt-0.5">Sen</div>}
                  {isTheirs && <div className="text-[10px] text-primary mt-0.5">{partnerName()}</div>}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
            <CardContent className="p-8 text-center space-y-3">
              <div className="flex justify-center items-center gap-3">
                <div className="text-center">
                  <div className="text-4xl"><Art name={signA!.art} /></div>
                  <p className="text-sm font-semibold mt-1">{signA!.name}</p>
                </div>
                <Heart className="h-6 w-6 text-primary" />
                <div className="text-center">
                  <div className="text-4xl"><Art name={signB!.art} /></div>
                  <p className="text-sm font-semibold mt-1">{signB!.name}</p>
                </div>
              </div>
              <p className="font-display text-5xl font-bold text-primary">{score}</p>
              <p className="font-semibold"><Art name={v.art} /> {v.title}</p>
              <p className="text-sm text-muted-foreground">{v.text}</p>
            </CardContent>
          </Card>

          <div className="grid gap-2 sm:grid-cols-2">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Burç Karakteri</p>
                <p className="text-sm font-semibold">{signA!.name}</p>
                <p className="text-xs text-muted-foreground">{signA!.traits}</p>
                <p className="text-xs text-muted-foreground mt-1">{ELEMENT_TEXT[signA!.element]}</p>
                <p className="text-sm font-semibold mt-2">{signB!.name}</p>
                <p className="text-xs text-muted-foreground">{signB!.traits}</p>
                <p className="text-xs text-muted-foreground mt-1">{ELEMENT_TEXT[signB!.element]}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Tavsiye</p>
                <div className="space-y-2 text-sm">
                  <p className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                    {score >= 80
                      ? "Birlikte yapacağınız her şey şanslı gözüküyor — bu hafta sonu için büyük plan yapın!"
                      : score >= 70
                        ? "Ortak bir hobi edinin; uyumunuz daha da artar."
                        : score >= 60
                          ? "Haftada bir 'açık konuşma' saati ayarlayın; farklarınız konuştukça küçülür."
                          : "Sabırlı olun; kavga yerine 'nasıl çözeriz' diye sorun."}
                  </p>
                  <p className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                    {signA!.element === signB!.element
                      ? "Aynı elementtesiniz: ritminiz birbirine çok benziyor."
                      : "Farklı elementtesiniz: farklılıklarınızı bir özellik değil, zenginlik olarak görün."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Button variant="outline" className="w-full" onClick={reset}>Yeniden Seç</Button>
        </div>
      )}
    </GameShell>
  );
}
