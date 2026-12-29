"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Check, Loader2, Lock, MessagesSquare, RotateCcw } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { PROGRAMS, type Program } from "@/lib/content/programs";
import { dayKeyOf } from "@/lib/day";
import { programState } from "@/lib/programs";
import { useIkimizStore } from "@/lib/store";
import type { Back } from "./kit";

function BackButton({ onBack }: Back) {
  return (
    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
      <ArrowLeft className="h-4 w-4" />
      Geri
    </Button>
  );
}

export function ProgramsPage({ onBack }: Back) {
  const { challengeDones, me, refreshChallenges } = useIkimizStore();
  const [open, setOpen] = useState<Program | null>(null);

  useEffect(() => {
    void refreshChallenges();
  }, [refreshChallenges]);

  if (open) return <ProgramPage program={open} onBack={() => setOpen(null)} />;
  const today = dayKeyOf(new Date());
  return (
    <div className="space-y-5">
      <BackButton onBack={onBack} />
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Programlar</h1>
        <p className="mt-1 text-sm text-muted-foreground">Her gün bir küçük adım ve bir soru. Yeni gün, ikiniz de bitirince ertesi gün açılır.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {PROGRAMS.map((p) => {
          const s = programState(p, challengeDones ?? [], me?.id ?? "", today);
          return (
            <button key={p.key} onClick={() => setOpen(p)} className="flex gap-4 rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary/40">
              <Art name={p.art} className="h-14 w-14 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{p.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{p.desc}</span>
                <Progress value={(s.completed / p.days.length) * 100} className="mt-3 h-1.5" aria-label={`${p.title} ilerlemesi`} />
                <span className="mt-1.5 block text-xs text-muted-foreground">
                  {s.finished ? "Tamamladınız" : s.started ? `${s.completed} / ${p.days.length} gün` : `${p.days.length} gün`}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ProgramPage({ program, onBack }: { program: Program } & Back) {
  const { toast } = useToast();
  const { challengeDones, me, partnerName, refreshChallenges } = useIkimizStore();
  const [pending, setPending] = useState<string | null>(null);
  const s = programState(program, challengeDones ?? [], me?.id ?? "", dayKeyOf(new Date()));

  async function mark(key: string, done: boolean) {
    setPending(key);
    try {
      await api("/api/challenges", { method: "POST", body: JSON.stringify({ challengeKey: key, done }) });
      await refreshChallenges();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Kaydedilemedi", variant: "destructive" });
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-5">
      <BackButton onBack={onBack} />
      <div className="flex items-center gap-4">
        <Art name={program.art} className="h-16 w-16 shrink-0" />
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{program.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{program.desc}</p>
        </div>
      </div>
      {s.finished && (
        <div className="flex items-center gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-4">
          <Art name="kutlama" className="h-12 w-12 shrink-0" />
          <p className="text-sm">Programı birlikte bitirdiniz. Size iyi gelen günü istediğiniz zaman tekrar okuyup yapabilirsiniz.</p>
        </div>
      )}
      <ol className="space-y-3">
        {program.days.map((d, i) => {
          const st = s.days[i];
          if (st.status !== "acik")
            return (
              <li key={st.key} className="flex items-center gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                <Lock className="h-4 w-4 shrink-0" aria-hidden />
                <span className="flex-1">{i + 1}. gün</span>
                <span className="text-xs">{st.status === "yarin" ? "Yarın açılır" : "Önceki günü bitirin"}</span>
              </li>
            );
          return (
            <li key={st.key} className={`rounded-2xl border bg-card p-4 ${st.mine && st.partner ? "border-primary/40" : ""}`}>
              <p className="text-xs font-semibold text-primary">{i + 1}. gün</p>
              <h2 className="mt-0.5 font-display text-lg font-bold">{d.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed">{d.task}</p>
              <p className="mt-3 flex gap-2 rounded-xl bg-muted/60 p-3 text-sm">
                <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span>{d.talk}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {st.mine && st.partner ? "İkiniz de yaptınız" : st.mine ? `${partnerName()} bekleniyor` : st.partner ? `${partnerName()} yaptı, sıra sende` : "Henüz işaretlenmedi"}
                </p>
                <Button size="sm" variant={st.mine ? "outline" : "default"} disabled={pending === st.key} onClick={() => void mark(st.key, !st.mine)}>
                  {pending === st.key ? <Loader2 className="h-4 w-4 animate-spin" /> : st.mine ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  {st.mine ? "Geri al" : "Yaptım"}
                </Button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
