"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BookHeart, Check, Loader2, Lock, MessagesSquare, RotateCcw } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { PROGRAMS, type Program } from "@/lib/content/programs";
import { dayKeyOf } from "@/lib/day";
import { formatTR } from "@/lib/dates";
import { programPickKey, programState, programSummary } from "@/lib/programs";
import { useIkimizStore } from "@/lib/store";
import { ShareRow, type Back } from "./kit";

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
                  {s.finished ? "Tamamladınız, özetiniz hazır" : s.started ? `${s.completed} / ${p.days.length} gün` : `${p.days.length} gün`}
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
      <ProgramSummaryCard program={program} />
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

const dayDate = (key: string) => formatTR(`${key}T12:00:00`);

/** Program bitince ikinizin birlikte baktığı özet */
function ProgramSummaryCard({ program }: { program: Program }) {
  const { toast } = useToast();
  const { challengeDones, me, memories, partnerName, refreshChallenges, refreshMemories } = useIkimizStore();
  const [choosing, setChoosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const s = programSummary(program, challengeDones ?? [], me?.id ?? "");
  const finished = !!s;

  useEffect(() => {
    if (finished) void refreshMemories();
  }, [finished, refreshMemories]);

  if (!s) return null;
  const { myPick, partnerPick } = s;
  const days = program.days;
  const title = `${program.title} programı`;
  const saved = memories?.some((m) => m.title === title && dayKeyOf(new Date(m.happenedAt)) === s.last);
  const open = myPick !== null && partnerPick !== null;
  const picksText = !open
    ? ""
    : myPick === partnerPick
      ? `İkimize de en iyi gelen gün: ${days[myPick].title}.`
      : `${me?.name}: ${days[myPick].title}. ${partnerName()}: ${days[partnerPick].title}.`;
  const text = `${program.title} programını birlikte bitirdik. ${days.length} gün, ${dayDate(s.first)} ile ${dayDate(s.last)} arasında. ${picksText}`.trim();

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    try {
      await work();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Kaydedilemedi", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }
  const post = (index: number, done: boolean) =>
    api("/api/challenges", { method: "POST", body: JSON.stringify({ challengeKey: programPickKey(program.key, index), done }) });
  const pick = (index: number) =>
    run(async () => {
      if (index !== myPick) {
        await post(index, true);
        if (myPick !== null) await post(myPick, false);
        await refreshChallenges();
      }
      setChoosing(false);
    });
  const save = () =>
    run(async () => {
      await api("/api/memories", { method: "POST", body: JSON.stringify({ title, happenedAt: `${s.last}T12:00:00+03:00`, note: text, icon: "yildiz" }) });
      await refreshMemories();
      toast({ title: "Anılarınıza eklendi" });
    });

  const facts = [
    { label: "Tamamlanan gün", value: String(days.length) },
    { label: "Aynı gün yaptığınız", value: String(s.sameDay) },
  ];
  return (
    <section aria-labelledby="ozet-baslik" className="space-y-4 rounded-2xl border border-primary/40 bg-primary/5 p-4">
      <div className="flex items-center gap-4">
        <Art name="kutlama" className="h-14 w-14 shrink-0" />
        <div>
          <h2 id="ozet-baslik" className="font-display text-xl font-bold">Birlikte bitirdiniz</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {s.first === s.last ? dayDate(s.last) : `${dayDate(s.first)} ile ${dayDate(s.last)} arasında`}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        {facts.map((f) => (
          <div key={f.label} className="rounded-xl border bg-card p-3">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="font-display text-2xl font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>

      {myPick === null || choosing ? (
        <fieldset disabled={busy} className="space-y-2">
          <legend className="text-sm font-semibold">Sana en iyi gelen gün hangisiydi?</legend>
          <p className="text-xs text-muted-foreground">
            {s.partnerPicked ? `${partnerName()} seçti. Sen de seçince ikinizinki açılır.` : "Seçimler ikiniz de seçince açılır."}
          </p>
          <div className="flex flex-wrap gap-2">
            {days.map((d, i) => (
              <Button key={d.title} variant={i === myPick ? "default" : "outline"} aria-pressed={i === myPick} className="h-11" onClick={() => void pick(i)}>
                {d.title}
              </Button>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <PickCard who="Sana en iyi gelen" title={days[myPick].title} talk={open ? days[myPick].talk : undefined} />
            {partnerPick !== null ? (
              <PickCard who={`${partnerName()} için en iyi gelen`} title={days[partnerPick].title} talk={partnerPick === myPick ? undefined : days[partnerPick].talk} />
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-dashed p-3 text-sm text-muted-foreground">
                <Lock className="h-4 w-4 shrink-0" aria-hidden />
                {partnerName()} seçince ikinizinki burada açılır.
              </div>
            )}
          </div>
          {open && (
            <p className="text-sm">
              {myPick === partnerPick ? "Aynı günü seçtiniz. O günün sorusunu bir kez daha konuşun." : "Şimdi birbirinizin gününün sorusunu birlikte konuşun."}
            </p>
          )}
          <Button variant="ghost" className="h-11" disabled={busy} onClick={() => setChoosing(true)}>
            <RotateCcw className="h-4 w-4" />
            Seçimimi değiştir
          </Button>
        </div>
      )}

      {open && !choosing && (
        <div className="flex flex-wrap items-center justify-center gap-2 border-t pt-4">
          <Button size="sm" disabled={busy || saved || memories === null} onClick={() => void save()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <BookHeart className="h-4 w-4" />}
            {saved ? "Anılarınızda" : "Anılara ekle"}
          </Button>
          <ShareRow text={text} />
        </div>
      )}
    </section>
  );
}

function PickCard({ who, title, talk }: { who: string; title: string; talk?: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="text-xs text-muted-foreground">{who}</p>
      <p className="mt-0.5 font-display text-lg font-bold">{title}</p>
      {talk && (
        <p className="mt-2 flex gap-2 text-sm">
          <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <span>{talk}</span>
        </p>
      )}
    </div>
  );
}
