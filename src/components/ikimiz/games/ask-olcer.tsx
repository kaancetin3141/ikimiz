"use client";

// Aşk Ölçer: İsimlere göre eğlenceli uyum ölçer (Date Point'in "Aşk Hesaplama"sı)

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, HeartPulse, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GameShell } from "./shared";
import { useIkimizStore } from "@/lib/store";

function loveScore(a: string, b: string): number {
  const s = (a + b).toLocaleLowerCase("tr-TR");
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return 55 + (h % 44); // 55-98 arası
}

function scoreMessage(score: number): { title: string; desc: string; art: ArtName } {
  if (score >= 90) return { title: "Kozmik aşk!", desc: "Yıldızlar ikinizi çoktan yazmış.", art: "galaksi" };
  if (score >= 80) return { title: "Alev alev!", desc: "Şu an çevredeki sıcaklığı hissediyor musun?", art: "alev" };
  if (score >= 70) return { title: "Sıcacık", desc: "Eller birbirini bulmuş, kalpler ritim tutuyor.", art: "kalp" };
  if (score >= 60) return { title: "Tatlı bir başlangıç", desc: "Biraz daha kahve ve çok daha fazla sohbet.", art: "kahve" };
  return { title: "İlginç bir kimya", desc: "Sıradışı çiftler sıradışı hikâyeler yazar.", art: "deney" };
}

export function AskOlcerGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [nameA, setNameA] = useState(me?.name ?? "");
  const [nameB, setNameB] = useState(partnerName());
  const [result, setResult] = useState<number | null>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (result === null) return;
    const t = setInterval(() => {
      setDisplay((d) => {
        if (d >= result) {
          clearInterval(t);
          return result;
        }
        return Math.min(result, d + Math.max(1, Math.ceil((result - d) / 8)));
      });
    }, 40);
    return () => clearInterval(t);
  }, [result]);

  function measure() {
    if (!nameA.trim() || !nameB.trim()) return;
    setDisplay(0);
    setResult(loveScore(nameA.trim(), nameB.trim()));
  }

  const msg = result !== null ? scoreMessage(result) : null;

  return (
    <GameShell title="Aşk Ölçer" desc="İsimleri yaz, kimyayı ölç. Sonuçlar tamamen şaka amaçlıdır... ama bir yere kadar." onBack={onBack}>
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
            <Input
              value={nameA}
              onChange={(e) => setNameA(e.target.value)}
              placeholder="İlk isim"
              className="text-center"
              maxLength={30}
            />
            <Heart className="h-5 w-5 mx-auto text-primary" />
            <Input
              value={nameB}
              onChange={(e) => setNameB(e.target.value)}
              placeholder="İkinci isim"
              className="text-center"
              maxLength={30}
            />
          </div>
          <Button className="w-full" size="lg" onClick={measure} disabled={!nameA.trim() || !nameB.trim()}>
            <HeartPulse className="h-4 w-4" />
            Aşkı Ölç
          </Button>
          <p className="text-[10px] text-muted-foreground text-center">
            İsimler aynıysa sonuç aynı çıkar — kader böyle bir şey.
          </p>
        </CardContent>
      </Card>

      {result !== null && msg && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/50 bg-gradient-to-br from-primary/15 to-transparent overflow-hidden">
            <CardContent className="p-8 text-center space-y-4 relative">
              <motion.div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/25 to-transparent"
                initial={{ height: "0%" }}
                animate={{ height: `${display}%` }}
                transition={{ ease: "easeOut" }}
              />
              <div className="relative space-y-3">
                <p className="text-4xl"><Art name={msg.art} /></p>
                <p className="font-display text-6xl font-bold text-primary">
                  {display}
                  <span className="text-2xl text-muted-foreground">%</span>
                </p>
                <p className="font-semibold">{msg.title}</p>
                <p className="text-sm text-muted-foreground">{msg.desc}</p>
                <Button variant="outline" size="sm" onClick={() => setResult(null)}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Yeni Ölçüm
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </GameShell>
  );
}
