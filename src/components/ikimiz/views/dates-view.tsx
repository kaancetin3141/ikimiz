"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Coins,
  Clock,
  Dices,
  Heart,
  Home,
  Landmark,
  MapPin,
  MoonStar,
  Mountain,
  Palette,
  PartyPopper,
  Sparkles,
  Check,
  Trees,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { DATE_IDEAS } from "@/lib/content/date-ideas";
import {
  BUDGET_LABELS,
  DURATION_LABELS,
  PLACE_LABELS,
  DATE_CATEGORY_LABELS,
  type Budget,
  type DateCategory,
  type DateIdea,
  type Duration,
  type Place,
} from "@/lib/content/types";

const CATEGORY_ICONS: Record<DateCategory, React.ElementType> = {
  romantik: Heart,
  eglence: PartyPopper,
  macera: Mountain,
  sanat: Palette,
  yemek: UtensilsCrossed,
  doga: Trees,
  kulturel: Landmark,
  gece: MoonStar,
};

const CATEGORY_CLASS: Record<DateCategory, string> = {
  romantik: "bg-rose-500/10 text-rose-500",
  eglence: "bg-fuchsia-500/10 text-fuchsia-500",
  macera: "bg-emerald-500/10 text-emerald-600",
  sanat: "bg-purple-500/10 text-purple-500",
  yemek: "bg-orange-500/10 text-orange-500",
  doga: "bg-green-500/10 text-green-600",
  kulturel: "bg-amber-500/10 text-amber-600",
  gece: "bg-indigo-500/10 text-indigo-400",
};

function IdeaCard({ idea }: { idea: DateIdea }) {
  const { toast } = useToast();
  const { favorites, doneDates, refreshDates } = useIkimizStore();
  const [busy, setBusy] = useState(false);

  const isFav = favorites?.includes(idea.id) ?? false;
  const isDone = doneDates?.some((d) => d.ideaId === idea.id) ?? false;
  const Icon = CATEGORY_ICONS[idea.category];

  async function toggleFav() {
    setBusy(true);
    try {
      const res = await api<{ favorited: boolean }>("/api/dates/favorite", {
        method: "POST",
        body: JSON.stringify({ ideaId: idea.id }),
      });
      await refreshDates();
      if (res.favorited) toast({ title: "Favorilere eklendi", description: idea.title });
    } catch {
      toast({ title: "İşlem başarısız", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function toggleDone() {
    setBusy(true);
    try {
      const res = await api<{ done: boolean }>("/api/dates/done", {
        method: "POST",
        body: JSON.stringify({ ideaId: idea.id }),
      });
      await refreshDates();
      if (res.done) {
        toast({ title: "Bir date daha tamam!", description: `${idea.title} — iyi ki yaptınız.` });
      }
    } catch {
      toast({ title: "İşlem başarısız", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={`h-full flex flex-col ${isDone ? "border-emerald-500/40" : ""}`}>
      <CardContent className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${CATEGORY_CLASS[idea.category]}`}>
            <Icon className="h-5.5 w-5.5" />
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className={`h-9 w-9 ${isFav ? "text-primary" : "text-muted-foreground"}`}
              onClick={toggleFav}
              disabled={busy}
              aria-label={isFav ? "Favorilerden çıkar" : "Favorilere ekle"}
            >
              <Heart className="h-4.5 w-4.5" fill={isFav ? "currentColor" : "none"} />
            </Button>
          </div>
        </div>
        <h3 className="mt-3 font-semibold leading-snug">{idea.title}</h3>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed flex-1">{idea.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="text-[10px] font-normal">
            <Coins className="h-3 w-3" />
            {BUDGET_LABELS[idea.budget]}
          </Badge>
          <Badge variant="secondary" className="text-[10px] font-normal">
            <Clock className="h-3 w-3" />
            {DURATION_LABELS[idea.duration]}
          </Badge>
          <Badge variant="secondary" className="text-[10px] font-normal">
            {idea.place === "evde" ? <Home className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
            {PLACE_LABELS[idea.place]}
          </Badge>
        </div>
        <Button
          variant={isDone ? "secondary" : "outline"}
          size="sm"
          className="mt-3 w-full"
          onClick={toggleDone}
          disabled={busy}
        >
          {isDone ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              Yaptık!
            </>
          ) : (
            "Yaptık olarak işaretle"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export function DatesView() {
  const { favorites } = useIkimizStore();
  const [category, setCategory] = useState<DateCategory | "hepsi">("hepsi");
  const [budget, setBudget] = useState<Budget | "hepsi">("hepsi");
  const [place, setPlace] = useState<Place | "hepsi">("hepsi");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [randomOpen, setRandomOpen] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [randomIdea, setRandomIdea] = useState<DateIdea | null>(null);

  const filtered = useMemo(() => {
    return DATE_IDEAS.filter(
      (i) =>
        (category === "hepsi" || i.category === category) &&
        (budget === "hepsi" || i.budget === budget) &&
        (place === "hepsi" || i.place === place) &&
        (!onlyFavs || (favorites?.includes(i.id) ?? false))
    );
  }, [category, budget, place, onlyFavs, favorites]);

  function rollRandom() {
    setRandomOpen(true);
    setRolling(true);
    setRandomIdea(null);
    let count = 0;
    const interval = setInterval(() => {
      setRandomIdea(DATE_IDEAS[Math.floor(Math.random() * DATE_IDEAS.length)]);
      count++;
      if (count >= 12) {
        clearInterval(interval);
        setRolling(false);
      }
    }, 90);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Date Önerileri
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {DATE_IDEAS.length} fikir, filtreler ve sürpriz zar. Kararı uygulama versin.
          </p>
        </div>
        <Button onClick={rollRandom} className="shrink-0">
          <Dices className="h-4 w-4" />
          <span className="hidden sm:inline">Bugün Ne Yapsak?</span>
          <span className="sm:hidden">Zar At</span>
        </Button>
      </div>

      {/* Filtreler */}
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            onClick={() => setCategory("hepsi")}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === "hepsi" ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"
            }`}
          >
            Hepsi
          </button>
          {(Object.keys(DATE_CATEGORY_LABELS) as DateCategory[]).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === c ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"
              }`}
            >
              {DATE_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={budget} onValueChange={(v) => setBudget(v as Budget | "hepsi")}>
            <SelectTrigger className="w-32" aria-label="Bütçe">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hepsi">Her bütçe</SelectItem>
              <SelectItem value="ucretsiz">Ücretsiz</SelectItem>
              <SelectItem value="ekonomik">Ekonomik</SelectItem>
              <SelectItem value="orta">Orta</SelectItem>
              <SelectItem value="ozel">Özel</SelectItem>
            </SelectContent>
          </Select>
          <Select value={place} onValueChange={(v) => setPlace(v as Place | "hepsi")}>
            <SelectTrigger className="w-32" aria-label="Yer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hepsi">Her yerde</SelectItem>
              <SelectItem value="evde">Evde</SelectItem>
              <SelectItem value="disarida">Dışarıda</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 ml-auto">
            <Switch id="only-favs" checked={onlyFavs} onCheckedChange={setOnlyFavs} />
            <Label htmlFor="only-favs" className="text-xs text-muted-foreground cursor-pointer">
              Sadece favoriler
            </Label>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length} öneri listeleniyor</p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>
          {filtered.map((idea) => (
            <motion.div
              key={idea.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
            >
              <IdeaCard idea={idea} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground">
            Bu filtrelerle eşleşen öneri yok. Filtreleri gevşetmeyi deneyin.
          </CardContent>
        </Card>
      )}

      {/* Rastgele öneri diyalogu */}
      <Dialog open={randomOpen} onOpenChange={setRandomOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Dices className="h-5 w-5 text-primary" />
              Bugünün önerisi
            </DialogTitle>
            <DialogDescription>Kararı zar verdi — sürprizi birlikte keşfedin.</DialogDescription>
          </DialogHeader>
          <AnimatePresence mode="wait">
            <motion.div
              key={randomIdea?.id ?? "rolling"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: rolling ? 0.05 : 0.3 }}
              className="text-center py-4"
            >
              {randomIdea ? (
                <>
                  <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${CATEGORY_CLASS[randomIdea.category]}`}
                  >
                    {(() => {
                      const Icon = CATEGORY_ICONS[randomIdea.category];
                      return <Icon className="h-8 w-8" />;
                    })()}
                  </div>
                  <h3 className={`mt-4 font-display font-bold ${rolling ? "text-lg" : "text-2xl"}`}>
                    {randomIdea.title}
                  </h3>
                  {!rolling && (
                    <>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {randomIdea.description}
                      </p>
                      <div className="mt-3 flex justify-center gap-1.5 flex-wrap">
                        <Badge variant="secondary" className="text-[10px]">{BUDGET_LABELS[randomIdea.budget]}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{DURATION_LABELS[randomIdea.duration]}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{PLACE_LABELS[randomIdea.place]}</Badge>
                      </div>
                      <Button className="mt-5" variant="outline" onClick={rollRandom}>
                        <Dices className="h-4 w-4" />
                        Bir daha at
                      </Button>
                    </>
                  )}
                </>
              ) : (
                <Dices className="h-12 w-12 mx-auto text-primary animate-bounce" />
              )}
            </motion.div>
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  );
}
