"use client";

// Oyun bileşenlerinde paylaşılan kabuk ve yardımcılar

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function GameShell({
  title,
  desc,
  onBack,
  children,
}: {
  title: string;
  desc?: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-bold">{title}</h2>
          {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Gizli cevap aşamalarında "telefonu geç" ekranı */
export function PassScreen({
  to,
  hint = "Cevabını görmesin diye biraz gözünü ondan ayır...",
  onReady,
}: {
  to: string;
  hint?: string;
  onReady: () => void;
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="p-8 sm:p-10 text-center space-y-4">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Telefonu Geç</p>
        <p className="font-display text-3xl font-bold">{to}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
        <Button size="lg" onClick={onReady}>
          Hazırım
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

/** Oyun içi ilerleme göstergesi */
export function ProgressPill({ current, total }: { current: number; total: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
      {current} / {total}
    </span>
  );
}
