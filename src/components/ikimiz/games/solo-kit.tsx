"use client";

import { type ReactNode, useCallback, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ArtName } from "@/lib/art/art";
import { cn } from "@/lib/utils";

/** Bu telefondaki en iyi skor */
export function useBest(key: string, lower = false) {
  const k = `ikimiz-best-${key}`;
  const [best, setBest] = useState<number | null>(() => {
    try {
      const v = localStorage.getItem(k);
      return v === null ? null : Number(v);
    } catch {
      return null;
    }
  });
  const submit = useCallback(
    (n: number) =>
      setBest((b) => {
        const next = b === null || (lower ? n < b : n > b) ? n : b;
        try {
          localStorage.setItem(k, String(next));
        } catch {
          // gizli sekmede kayıt tutulmaz
        }
        return next;
      }),
    [k, lower]
  );
  return { best, submit };
}

export function EndCard({ art, title, children, onAgain, again = "Bir daha" }: { art: ArtName; title: string; children?: ReactNode; onAgain: () => void; again?: string }) {
  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
      <CardContent className="flex flex-col items-center gap-3 p-7 text-center">
        <Art name={art} className="h-20 w-20" />
        <p className="font-display text-2xl font-bold">{title}</p>
        {children && <div className="text-sm text-muted-foreground">{children}</div>}
        <Button onClick={onAgain}>
          <RotateCcw className="h-4 w-4" />
          {again}
        </Button>
      </CardContent>
    </Card>
  );
}

export function StartCard({ art, lines, children }: { art: ArtName; lines: string[]; children: ReactNode }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
        <Art name={art} className="h-20 w-20" />
        <ul className="space-y-1 text-sm text-muted-foreground">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-2">{children}</div>
      </CardContent>
    </Card>
  );
}

/** Seçenekler; `answer` verildiyse doğru yeşil, yanlış seçim kırmızı olur */
export function Choices({ options, picked, answer, onPick }: { options: string[]; picked: number | null; answer: number | null; onPick: (i: number) => void }) {
  return (
    <div className="grid gap-2">
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          disabled={picked !== null}
          onClick={() => onPick(i)}
          className={cn(
            "min-h-12 rounded-xl border bg-card px-4 py-2.5 text-left text-sm transition-colors enabled:hover:border-primary/50",
            picked !== null && answer === i && "border-emerald-500 bg-emerald-500/10",
            picked === i && answer !== null && answer !== i && "border-rose-500 bg-rose-500/10",
            picked === i && answer === null && "border-primary bg-primary/10"
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
