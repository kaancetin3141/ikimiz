"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Camera,
  Check,
  Clock,
  Coffee,
  Copy,
  Film,
  Gamepad2,
  Lightbulb,
  ListChecks,
  LayoutTemplate,
  Music,
  Palmtree,
  Palette,
  Pizza,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Trees,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useIkimizStore } from "@/lib/store";
import { DATE_PLAN_TEMPLATES, NOTE_TEMPLATES } from "@/lib/content/templates";
import {
  BUDGET_LABELS,
  NOTE_CATEGORY_LABELS,
  type NoteCategory,
} from "@/lib/content/types";

const TEMPLATE_ICONS: Record<string, React.ElementType> = {
  Film,
  UtensilsCrossed,
  Trees,
  Music,
  Gamepad2,
  Coffee,
  Star,
  Wine,
  Camera,
  BookOpen,
  Sparkles,
  Sun,
  Palmtree,
  ShoppingBag,
  Pizza,
  Palette,
};

function PlanDialog({ planId }: { planId: string }) {
  const plan = DATE_PLAN_TEMPLATES.find((p) => p.id === planId)!;
  const [checked, setChecked] = useState<boolean[]>(() => new Array(plan.checklist.length).fill(false));
  const doneCount = checked.filter(Boolean).length;
  const Icon = TEMPLATE_ICONS[plan.icon] ?? Sparkles;

  return (
    <DialogContent className="max-h-[90dvh] overflow-y-auto scroll-thin">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2.5 pr-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </span>
          {plan.title}
        </DialogTitle>
        <DialogDescription className="flex items-center gap-1.5">
          Adım adım planı izleyin, hazırlık listesini tamamlayın.
        </DialogDescription>
      </DialogHeader>

      <p className="text-sm text-muted-foreground -mt-1">{plan.description}</p>

      <div className="flex gap-1.5 flex-wrap">
        <Badge variant="secondary" className="text-[10px]">
          <Clock className="h-3 w-3" />
          {plan.duration}
        </Badge>
        <Badge variant="secondary" className="text-[10px]">
          {BUDGET_LABELS[plan.budget]}
        </Badge>
      </div>

      {/* Adım adım akış */}
      <div className="relative pl-1">
        <h4 className="text-sm font-semibold mb-3">Akış</h4>
        <div className="space-y-0">
          {plan.steps.map((s, i) => (
            <div key={i} className="relative flex gap-4 pb-4 last:pb-0">
              {i < plan.steps.length - 1 && (
                <span className="absolute left-[13px] top-7 bottom-0 w-px bg-border" aria-hidden="true" />
              )}
              <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                {i + 1}
              </span>
              <div className="min-w-0 -mt-0.5">
                <p className="text-sm">
                  <span className="text-[11px] font-mono text-muted-foreground mr-1.5">{s.time}</span>
                  <span className="font-medium">{s.title}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hazırlık listesi */}
      <div>
        <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
          <ListChecks className="h-4 w-4 text-primary" />
          Hazırlık listesi
          <span className="text-xs font-normal text-muted-foreground">
            ({doneCount}/{plan.checklist.length})
          </span>
        </h4>
        <div className="rounded-xl border p-3.5 space-y-2.5">
          {plan.checklist.map((c, i) => (
            <label key={i} className="flex items-start gap-2.5 text-sm cursor-pointer">
              <Checkbox
                checked={checked[i]}
                onCheckedChange={(v) => {
                  const next = [...checked];
                  next[i] = v === true;
                  setChecked(next);
                }}
              />
              <span className={checked[i] ? "line-through text-muted-foreground" : ""}>{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-secondary/60 p-3.5 flex gap-2.5 text-sm">
        <Lightbulb className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <p>
          <span className="font-semibold">İpucu: </span>
          {plan.tip}
        </p>
      </div>
    </DialogContent>
  );
}

function PlanCard({ planId }: { planId: string }) {
  const plan = DATE_PLAN_TEMPLATES.find((p) => p.id === planId)!;
  const Icon = TEMPLATE_ICONS[plan.icon] ?? Sparkles;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-left rounded-2xl border bg-card p-5 hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 h-full">
          <div className="flex items-start justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-6 w-6" />
            </span>
            <div className="flex gap-1">
              <Badge variant="secondary" className="text-[10px]">{plan.duration}</Badge>
            </div>
          </div>
          <h3 className="mt-3 font-semibold">{plan.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {plan.description}
          </p>
          <p className="mt-3 text-xs text-primary font-medium flex items-center gap-1">
            <Plus className="h-3.5 w-3.5" />
            Planı incele
          </p>
        </button>
      </DialogTrigger>
      <PlanDialog planId={planId} />
    </Dialog>
  );
}

function NoteCard({ noteId, partnerName }: { noteId: string; partnerName: string }) {
  const { toast } = useToast();
  const note = NOTE_TEMPLATES.find((n) => n.id === noteId)!;

  function copy() {
    const text = note.body.replaceAll("{es}", partnerName);
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Kopyalandı!", description: "Partnere yapıştır ve gönder." });
    });
  }

  return (
    <Card className="h-full flex flex-col">
      <CardContent className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="text-[10px]">
            {NOTE_CATEGORY_LABELS[note.category]}
          </Badge>
        </div>
        <h3 className="mt-2.5 font-semibold text-sm">{note.title}</h3>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed flex-1 whitespace-pre-line line-clamp-5">
          {note.body.replaceAll("{es}", partnerName)}
        </p>
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={copy}>
          <Copy className="h-3.5 w-3.5" />
          Kopyala
        </Button>
      </CardContent>
    </Card>
  );
}

export function TemplatesView() {
  const { partnerName } = useIkimizStore();
  const [tab, setTab] = useState<"plans" | "notes">("plans");
  const [noteCat, setNoteCat] = useState<NoteCategory | "hepsi">("hepsi");

  const filteredNotes = useMemo(
    () => (noteCat === "hepsi" ? NOTE_TEMPLATES : NOTE_TEMPLATES.filter((n) => n.category === noteCat)),
    [noteCat]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <LayoutTemplate className="h-6 w-6 text-primary" />
          Şablonlar
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Hazır date planları ve sevgi notları. Doldur, uygula, kopyala.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "plans" | "notes")}>
        <TabsList className="grid w-full grid-cols-2 max-w-xs">
          <TabsTrigger value="plans">Date Planları</TabsTrigger>
          <TabsTrigger value="notes">Sevgi Notları</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "plans" ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          {DATE_PLAN_TEMPLATES.map((p) => (
            <PlanCard key={p.id} planId={p.id} />
          ))}
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <button
              onClick={() => setNoteCat("hepsi")}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                noteCat === "hepsi" ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
              }`}
            >
              Hepsi
            </button>
            {(Object.keys(NOTE_CATEGORY_LABELS) as NoteCategory[]).map((c) => (
              <button
                key={c}
                onClick={() => setNoteCat(c)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  noteCat === c ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
                }`}
              >
                {NOTE_CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredNotes.map((n) => (
              <NoteCard key={n.id} noteId={n.id} partnerName={partnerName()} />
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
        <Check className="h-3.5 w-3.5 text-emerald-600" />
        Notlarda {`{es}`}, partnerinin adıyla otomatik değiştirilir.
      </p>
    </div>
  );
}
