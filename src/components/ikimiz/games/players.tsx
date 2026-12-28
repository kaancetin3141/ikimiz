"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useIkimizStore } from "@/lib/store";

/** Kalabalık oyunlar için isim listesi; ikiniz baştan eklidir */
export function PlayerSetup({ min, max, start, label = "Oyuna başla" }: { min: number; max: number; start: (names: string[]) => void; label?: string }) {
  const { me, couple } = useIkimizStore();
  const [names, setNames] = useState<string[]>(() => [me?.name, couple?.partner?.name].filter((x): x is string => !!x));
  const [text, setText] = useState("");
  const clean = text.trim();
  const dup = names.some((n) => n.toLocaleLowerCase("tr-TR") === clean.toLocaleLowerCase("tr-TR"));
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <p className="text-sm font-semibold">
          Kimler oynuyor? <span className="font-normal text-muted-foreground">En az {min}, en çok {max} kişi</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {names.map((n) => (
            <span key={n} className="inline-flex items-center gap-1 rounded-full bg-muted py-1 pl-3 pr-1 text-sm">
              {n}
              <button type="button" onClick={() => setNames(names.filter((x) => x !== n))} aria-label={`${n} çıkar`} className="rounded-full p-1.5 hover:bg-background">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!clean || dup || names.length >= max) return;
            setNames([...names, clean]);
            setText("");
          }}
        >
          <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={20} placeholder="İsim ekle" aria-label="Oyuncu adı" />
          <Button type="submit" variant="outline" size="icon" aria-label="Ekle" disabled={!clean || dup || names.length >= max}>
            <Plus className="h-4 w-4" />
          </Button>
        </form>
        <Button className="w-full" disabled={names.length < min} onClick={() => start(names)}>
          {names.length < min ? `${min - names.length} kişi daha ekle` : label}
        </Button>
      </CardContent>
    </Card>
  );
}
