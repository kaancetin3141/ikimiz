"use client";

// Sırrı paylaşan oyunlar: Ok mu Nok mu?, Hiç Olmadım, 10 Üzerinden 10 Ama?
// Ortak akış: sen cevapla → telefonu geç → partner cevaplasın → karşılaştır.

import type { ArtName } from "@/lib/art/art";
import { Art } from "@/components/ikimiz/art/art";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleCheck, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { GameShell, PassScreen, ProgressPill } from "./shared";
import { useIkimizStore } from "@/lib/store";
import { OKNOK_ITEMS, NEVER_EVER_ITEMS, TRADE_OFF_ITEMS } from "@/lib/content/games-extra";
import { OKNOK_CATEGORY_LABELS, type OkNokCategory, type OkNokItem } from "@/lib/content/types";

type Phase = "me" | "pass" | "partner" | "reveal" | "done";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- Ok mu Nok mu? ----------

export function OkNokGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [category, setCategory] = useState<OkNokCategory | null>(null);
  const [deck, setDeck] = useState<OkNokItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("me");
  const [mine, setMine] = useState<"ok" | "nok" | null>(null);
  const [theirs, setTheirs] = useState<"ok" | "nok" | null>(null);
  const [matchCount, setMatchCount] = useState(0);

  function pickCategory(cat: OkNokCategory) {
    setCategory(cat);
    setDeck(shuffle(OKNOK_ITEMS.filter((i) => i.category === cat)));
    setIdx(0);
    setPhase("me");
    setMine(null);
    setTheirs(null);
    setMatchCount(0);
  }

  function reset() {
    setCategory(null);
    setDeck([]);
  }

  const item = deck[idx];

  if (!category) {
    return (
      <GameShell title="Ok mu Nok mu?" desc="Duruma ikiniz de ayrı ayrı karar verin; farklı düştüğünüz yerde asıl sohbet başlar." onBack={onBack}>
        <div className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(OKNOK_CATEGORY_LABELS) as OkNokCategory[]).map((cat) => {
            const meta = OKNOK_CATEGORY_LABELS[cat];
            const count = OKNOK_ITEMS.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => pickCategory(cat)}
                className="rounded-2xl border bg-card p-5 text-center hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
              >
                <div className="text-3xl"><Art name={meta.art} /></div>
                <h3 className="mt-2 font-semibold">{meta.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{meta.desc}</p>
                <Badge variant="secondary" className="mt-2">{count} durum</Badge>
              </button>
            );
          })}
        </div>
      </GameShell>
    );
  }

  if (!item) return null;

  return (
    <GameShell title={`Ok mu Nok mu? · ${OKNOK_CATEGORY_LABELS[category].title}`} onBack={category && idx === 0 && phase === "me" && mine === null ? onBack : reset}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name={matchCount === deck.length ? "tokalasma" : "simsek"} /></div>
            <p className="font-display text-3xl font-bold">
              {matchCount}/{deck.length}
            </p>
            <p className="text-sm text-muted-foreground">durumda aynı fikirde oldunuz</p>
            {matchCount < deck.length && (
              <p className="text-xs text-muted-foreground">Farklı düştüğünüz durumları konuşun — asıl eğlence orada!</p>
            )}
            <Button className="mt-2" onClick={reset}>
              Başka Kategori
            </Button>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} onReady={() => setPhase("partner")} />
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
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Durum</p>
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

          {(phase === "me" || phase === "partner") && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="lg"
                variant="outline"
                className="h-20 flex-col gap-1 border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                onClick={() => {
                  if (phase === "me") {
                    setMine("ok");
                    setPhase("pass");
                  } else {
                    const t: "ok" | "nok" = "ok";
                    setTheirs(t);
                    if (mine === t) setMatchCount((c) => c + 1);
                    setPhase("reveal");
                  }
                }}
              >
                <CircleCheck className="h-5 w-5" />
                <span className="font-semibold">Ok</span>
                <span className="text-[10px] font-normal text-muted-foreground">Bence sorun değil</span>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-20 flex-col gap-1 border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400"
                onClick={() => {
                  if (phase === "me") {
                    setMine("nok");
                    setPhase("pass");
                  } else {
                    const t: "ok" | "nok" = "nok";
                    setTheirs(t);
                    if (mine === t) setMatchCount((c) => c + 1);
                    setPhase("reveal");
                  }
                }}
              >
                <X className="h-5 w-5" />
                <span className="font-semibold">Nok</span>
                <span className="text-[10px] font-normal text-muted-foreground">Kırmızı çizgim</span>
              </Button>
            </div>
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={mine === theirs ? "border-emerald-600/40" : "border-amber-500/50"}>
                <CardContent className="p-5 text-center space-y-3">
                  <p className="text-3xl"><Art name={mine === theirs ? "tokalasma" : "simsek"} /></p>
                  <p className="font-semibold">{mine === theirs ? "Aynı fikirdesiniz!" : "Farklı düşünüyorsunuz!"}</p>
                  <div className="flex justify-center gap-3 text-sm">
                    <span className="rounded-full bg-muted px-3 py-1">
                      {me?.name}: <strong>{mine === "ok" ? "Ok" : "Nok"}</strong>
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1">
                      {partnerName()}: <strong>{theirs === "ok" ? "Ok" : "Nok"}</strong>
                    </span>
                  </div>
                </CardContent>
              </Card>
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  if (idx + 1 >= deck.length) {
                    setPhase("done");
                  } else {
                    setIdx(idx + 1);
                    setMine(null);
                    setTheirs(null);
                    setPhase("me");
                  }
                }}
              >
                Sıradaki Durum
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}

// ---------- Hiç Olmadım ----------

export function HicOlmadimGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const deck = useMemo(() => shuffle(NEVER_EVER_ITEMS), []);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("me");
  const [mine, setMine] = useState<"yaptim" | "yapmadim" | null>(null);
  const [theirs, setTheirs] = useState<"yaptim" | "yapmadim" | null>(null);
  const [bothDid, setBothDid] = useState(0);

  const item = deck[idx];

  function answer(a: "yaptim" | "yapmadim") {
    if (phase === "me") {
      setMine(a);
      setPhase("pass");
    } else {
      setTheirs(a);
      if (mine === "yaptim" && a === "yaptim") setBothDid((c) => c + 1);
      setPhase("reveal");
    }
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

  function restart() {
    setIdx(0);
    setMine(null);
    setTheirs(null);
    setPhase("me");
    setBothDid(0);
  }

  const revealText = ((): { art: ArtName; text: string } => {
    if (mine === "yaptim" && theirs === "yaptim") return { art: "seytan", text: "İkiniz de yapmışsınız!" };
    if (mine === "yaptim" && theirs === "yapmadim") return { art: "goz", text: `Sadece ${me?.name} yapmış!` };
    if (mine === "yapmadim" && theirs === "yaptim") return { art: "goz", text: `Sadece ${partnerName()} yapmış!` };
    return { art: "parilti", text: "İkiniz de tertemizsiniz!" };
  })();

  return (
    <GameShell title="Hiç Olmadım" desc="İtiraf kartları: ikiniz de ayrı ayrı 'yaptım / yapmadım' deyin, sonra karşılaştırın." onBack={onBack}>
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <div className="text-4xl"><Art name="seytan" /></div>
            <p className="font-display text-3xl font-bold">{bothDid}</p>
            <p className="text-sm text-muted-foreground">kartta ikiniz de yapmışsınız — bu kaçıncı itiraf, o kadar samimi!</p>
            <Button className="mt-2" onClick={restart}>
              Baştan Oyna
            </Button>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} onReady={() => setPhase("partner")} />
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
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Hiç...</p>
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

          {(phase === "me" || phase === "partner") && (
            <div className="grid grid-cols-2 gap-3">
              <Button size="lg" className="h-20 flex-col gap-1" onClick={() => answer("yaptim")}>
                <Check className="h-5 w-5" />
                <span className="font-semibold">Yaptım</span>
                <span className="text-[10px] font-normal opacity-80">Gunah bende</span>
              </Button>
              <Button size="lg" variant="outline" className="h-20 flex-col gap-1" onClick={() => answer("yapmadim")}>
                <X className="h-5 w-5" />
                <span className="font-semibold">Yapmadım</span>
                <span className="text-[10px] font-normal text-muted-foreground">Tertemizim</span>
              </Button>
            </div>
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={mine === theirs ? "border-emerald-600/40" : "border-amber-500/50"}>
                <CardContent className="p-5 text-center space-y-3">
                  <p className="text-3xl"><Art name={revealText.art} /></p>
                  <p className="font-semibold">{revealText.text}</p>
                  <div className="flex justify-center gap-3 text-sm">
                    <span className="rounded-full bg-muted px-3 py-1">
                      {me?.name}: <strong>{mine === "yaptim" ? "Yaptım" : "Yapmadım"}</strong>
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1">
                      {partnerName()}: <strong>{theirs === "yaptim" ? "Yaptım" : "Yapmadım"}</strong>
                    </span>
                  </div>
                </CardContent>
              </Card>
              <Button className="w-full" size="lg" onClick={next}>
                Sıradaki Kart
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}

// ---------- 10 Üzerinden 10 Ama? ----------

export function OnUzerindenGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const deck = useMemo(() => shuffle(TRADE_OFF_ITEMS), []);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("me");
  const [mine, setMine] = useState<number>(10);
  const [theirs, setTheirs] = useState<number>(10);
  const [averages, setAverages] = useState<number[]>([]);

  const item = deck[idx];

  function submitMine(v: number) {
    setMine(v);
    setPhase("pass");
  }

  function submitTheirs(v: number) {
    setTheirs(v);
    setAverages((a) => [...a, (mine + v) / 2]);
    setPhase("reveal");
  }

  function next() {
    if (idx + 1 >= deck.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setMine(10);
      setTheirs(10);
      setPhase("me");
    }
  }

  function restart() {
    setIdx(0);
    setMine(10);
    setTheirs(10);
    setAverages([]);
    setPhase("me");
  }

  const finalAvg =
    averages.length > 0 ? (averages.reduce((s, a) => s + a, 0) / averages.length).toFixed(1) : null;

  function verdictText(v: number) {
    if (v >= 8) return "Tam not! Bu şart ikinci planda kalır";
    if (v >= 6) return "Kabul edilebilir ama pazarlık konusu";
    if (v >= 4) return "Eh işte, zorlama bir kabul";
    return "Bu şartla olmaz, masaya geldi bile";
  }

  return (
    <GameShell
      title="10 Üzerinden 10 Ama?"
      desc="Viral trend: 'İdeal sevgilim böyle olsun, ama...' İkiniz de ayrı ayrı puan verin."
      onBack={onBack}
    >
      {phase === "done" ? (
        <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-8 text-center space-y-3">
            <Star className="h-8 w-8 mx-auto text-primary" />
            <p className="font-display text-4xl font-bold">{finalAvg}</p>
            <p className="text-sm text-muted-foreground">ilişkinizin bu şartlarla ortalama puanı</p>
            <p className="text-xs text-muted-foreground">
              {Number(finalAvg) >= 8
                ? "Şartlar sizi yıkmıyor, aşk dayanıklı!"
                : "Şartlar biraz ağır; müzakerelere devam!"}
            </p>
            <Button className="mt-2" onClick={restart}>
              Baştan Oyna
            </Button>
          </CardContent>
        </Card>
      ) : phase === "pass" ? (
        <PassScreen to={partnerName()} hint="Puanını ona göstermeden geç..." onReady={() => setPhase("partner")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProgressPill current={idx + 1} total={deck.length} />
            <Badge variant="outline">
              {phase === "me" ? `Sıra: ${me?.name}` : phase === "partner" ? `Sıra: ${partnerName()}` : "Sonuç"}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-6 sm:p-8 text-center space-y-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">İdeal sevgilim...</p>
              <p className="font-display text-lg sm:text-xl font-semibold">{item.ideal}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mt-2">Ama!</p>
              <p className="font-display text-lg sm:text-xl font-semibold text-primary">{item.ama}</p>
            </CardContent>
          </Card>

          {phase === "me" && (
            <Card>
              <CardContent className="p-5 space-y-4">
                <p className="text-sm font-medium text-center">Bu şartla hâlâ kaç puan veriyorsun?</p>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[mine]}
                    min={0}
                    max={10}
                    step={1}
                    onValueChange={(v) => setMine(v[0] ?? 0)}
                  />
                  <span className="font-display text-3xl font-bold w-14 text-center">{mine}</span>
                </div>
                <Button className="w-full" size="lg" onClick={() => submitMine(mine)}>
                  Puanımı Kaydettim, Geç
                </Button>
              </CardContent>
            </Card>
          )}

          {phase === "partner" && (
            <Card>
              <CardContent className="p-5 space-y-4">
                <p className="text-sm font-medium text-center">{partnerName()}, sen kaç puan veriyorsun?</p>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[theirs]}
                    min={0}
                    max={10}
                    step={1}
                    onValueChange={(v) => setTheirs(v[0] ?? 0)}
                  />
                  <span className="font-display text-3xl font-bold w-14 text-center">{theirs}</span>
                </div>
                <Button className="w-full" size="lg" onClick={() => submitTheirs(theirs)}>
                  Karşılaştır
                </Button>
              </CardContent>
            </Card>
          )}

          {phase === "reveal" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className="border-primary/40">
                <CardContent className="p-5 text-center space-y-3">
                  <div className="flex justify-center gap-4 text-sm">
                    <span className="rounded-full bg-muted px-3 py-1.5">
                      {me?.name}: <strong className="font-display text-lg">{mine}</strong>
                    </span>
                    <span className="rounded-full bg-muted px-3 py-1.5">
                      {partnerName()}: <strong className="font-display text-lg">{theirs}</strong>
                    </span>
                  </div>
                  <p className="font-display text-3xl font-bold text-primary">
                    Ortalama {((mine + theirs) / 2).toFixed(1)}
                  </p>
                  <p className="text-sm text-muted-foreground">{verdictText((mine + theirs) / 2)}</p>
                </CardContent>
              </Card>
              <Button className="w-full" size="lg" onClick={next}>
                Sıradaki Şart
              </Button>
            </motion.div>
          )}
        </div>
      )}
    </GameShell>
  );
}
