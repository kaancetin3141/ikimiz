"use client";

import { useState } from "react";
import { Art } from "@/components/ikimiz/art/art";
import { GameShell, ProgressPill } from "@/components/ikimiz/games/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { type FunTest, SCALE, TESTS, testResult } from "@/lib/content/tests";
import { cn } from "@/lib/utils";
import { type Back, ShareRow } from "./kit";

const GROUPS = ["Aşk ve ilişki", "Kendini tanı", "Eğlencelik", "Zihin"] as const;

export function TestsPage({ onBack }: Back) {
  const [t, setT] = useState<FunTest | null>(null);
  if (t) return <RunTest key={t.id} t={t} onBack={() => setT(null)} />;
  return (
    <GameShell title="Testler" desc={`${TESTS.length} test. Eğlence ve sohbet içindir, uzman değerlendirmesi değildir.`} onBack={onBack}>
      {GROUPS.map((g) => (
        <section key={g} className="space-y-3">
          <h3 className="font-display text-lg font-bold">{g}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {TESTS.filter((x) => x.group === g).map((x) => (
              <button key={x.id} onClick={() => setT(x)} className="flex items-center gap-4 rounded-2xl border bg-card p-4 text-left hover:border-primary/40">
                <Art name={x.art} className="h-12 w-12" />
                <span>
                  <span className="block font-semibold">{x.title}</span>
                  <span className="block text-xs text-muted-foreground">{x.desc} {x.items.length} soru</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </GameShell>
  );
}

function RunTest({ t, onBack }: { t: FunTest } & Back) {
  const [a, setA] = useState<number[]>([]);
  const i = a.length;
  const item = t.items[i];
  if (!item) {
    const r = testResult(t, a);
    return (
      <GameShell title={t.title} onBack={onBack}>
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="space-y-3 p-7 text-center">
            <Art name={t.art} className="mx-auto h-20 w-20" />
            {r.pct !== null && <p className="font-display text-5xl font-bold text-primary">%{r.pct}</p>}
            <p className="font-display text-2xl font-bold">{r.title}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{r.text}</p>
            <ShareRow text={`${t.title} testinde sonucum: ${r.title}${r.pct !== null ? ` (yüzde ${r.pct})` : ""}. ${r.text}`} />
            <Button variant="ghost" size="sm" onClick={() => setA([])}>Tekrar çöz</Button>
          </CardContent>
        </Card>
        {t.kind === "dogru" && (
          <Card>
            <CardContent className="space-y-3 p-5 text-sm">
              {t.items.map((q, k) => (
                <div key={q.q}>
                  <p className="font-medium">{q.q}</p>
                  <p className={cn("text-xs", a[k] === q.a ? "text-emerald-600" : "text-rose-600")}>
                    {a[k] === q.a ? "Doğru" : `Sen: ${q.o[a[k]]}`}. Cevap {q.o[q.a]}: {q.why}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </GameShell>
    );
  }
  const q = Array.isArray(item) ? item[0] : item.q;
  const options = Array.isArray(item) ? [...SCALE.keys()].reverse().map((k) => [SCALE[k], k] as const) : item.o.map((x, k) => [x, k] as const);
  return (
    <GameShell title={t.title} onBack={i ? () => setA(a.slice(0, -1)) : onBack}>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-[width]" style={{ width: `${(i / t.items.length) * 100}%` }} />
      </div>
      <Card>
        <CardContent className="space-y-5 p-6 text-center">
          <ProgressPill current={i + 1} total={t.items.length} />
          <p className="font-display text-xl font-bold leading-snug">{q}</p>
          <div className="grid gap-2">
            {options.map(([label, k]) => (
              <Button key={`${i}-${label}`} variant="outline" className="h-auto min-h-12 whitespace-normal py-2.5" onClick={() => setA([...a, k])}>
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </GameShell>
  );
}
