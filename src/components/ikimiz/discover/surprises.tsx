"use client";

// Partnere hazırlanan sürprizler: Aşk Kavanozu, Kediyi Kurtar, Hatırlıyor musun?

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { GameShell, ProgressPill } from "@/components/ikimiz/games/shared";
import { Choices } from "@/components/ikimiz/games/solo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import type { ArtName } from "@/lib/art/art";
import { compressImage } from "@/lib/compress-image";
import { KEDI_SORULAR } from "@/lib/content/suggest";
import { range } from "@/lib/play/types";
import { useIkimizStore } from "@/lib/store";
import { CAT_GOAL, type SurpriseView } from "@/lib/surprise";
import { cn } from "@/lib/utils";
import type { Back } from "./kit";

type Kind = SurpriseView["kind"];
const INFO: Record<Kind, { title: string; art: ArtName; desc: string }> = {
  kavanoz: { title: "Aşk Kavanozu", art: "kavanoz", desc: "Notlarını kavanoza koy, partnerin her gün birini açsın." },
  kedi: { title: "Kediyi Kurtar", art: "kedi-kafes", desc: `Kendinle ilgili on soru hazırla. ${CAT_GOAL} doğru kafesi açar.` },
  hatira: { title: "Hatırlıyor musun?", art: "mektup", desc: "Fotoğraflarınıza soru ekle, doğru bilince notun açılsın." },
};

export function SurprisePage({ kind, onBack }: Back & { kind: Kind }) {
  const { toast } = useToast();
  const { couple, partnerName } = useIkimizStore();
  const [list, setList] = useState<SurpriseView[] | null>(null);
  const [open, setOpen] = useState<SurpriseView | null>(null);
  const [create, setCreate] = useState(false);
  const info = INFO[kind];
  const paired = !!couple?.partner;
  const load = useCallback(() => {
    api<{ surprises: SurpriseView[] }>("/api/surprises")
      .then((r) => setList(r.surprises.filter((s) => s.kind === kind)))
      .catch(() => setList([]));
  }, [kind]);
  useEffect(load, [load]);
  const back = () => {
    setOpen(null);
    setCreate(false);
    load();
  };
  const show = async (id: string) => {
    try {
      setOpen((await api<{ surprise: SurpriseView }>(`/api/surprises?id=${id}`)).surprise);
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Açılamadı", variant: "destructive" });
    }
  };
  if (create) return <Create kind={kind} onBack={back} />;
  if (open) return <Play s={open} set={setOpen} onBack={back} />;
  return (
    <GameShell title={info.title} desc={info.desc} onBack={onBack}>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
          <Art name={info.art} className="h-24 w-24" />
          <Button disabled={!paired} onClick={() => setCreate(true)}>{paired ? `${partnerName()} için hazırla` : "Partnerinle eşleşince açılır"}</Button>
        </CardContent>
      </Card>
      {!list && <Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" />}
      {list?.map((s) => (
        <Card key={s.id} className={cn(!s.mine && !s.done && "border-primary/50")}>
          <CardContent className="flex items-center gap-3 p-4">
            <button className="min-w-0 flex-1 text-left" onClick={() => void show(s.id)}>
              <span className="block text-sm font-semibold">{s.mine ? `${partnerName()} için hazırladığın` : `${partnerName()} sana hazırladı`}</span>
              <span className="block text-xs text-muted-foreground">
                {s.kind === "kavanoz" ? `${s.opened.length}/${s.total} not açıldı${!s.mine && s.today ? ", bugünün notu seni bekliyor" : ""}` : s.done ? `Bitti: ${s.score}/${s.total} doğru` : `${s.answers.length}/${s.total} soru cevaplandı`}
              </span>
            </button>
            {s.mine ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sil"
                onClick={async () => {
                  if (!window.confirm("Bu sürpriz silinsin mi? Partnerin de göremez.")) return;
                  await api(`/api/surprises?id=${s.id}`, { method: "DELETE" }).catch(() => {});
                  load();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            ) : (
              <Button size="sm" onClick={() => void show(s.id)}>Aç</Button>
            )}
          </CardContent>
        </Card>
      ))}
    </GameShell>
  );
}

function Jar({ total, opened }: { total: number; opened: number }) {
  const left = total - opened;
  const colors = ["#f9a8b8", "#fbd38d", "#a7dcc3", "#b9d9f2", "#d5c6f3"];
  return (
    <svg viewBox="0 0 160 190" className="mx-auto w-44" role="img" aria-label={`Kavanozda ${left} not kaldı`}>
      <path d="M22 44h116q10 0 10 14v104q0 22-22 22H34q-22 0-22-22V58q0-14 10-14Z" fill="#e8f4fa" stroke="#9cc6da" strokeWidth="3" />
      {range(left).map((i) => {
        const x = 34 + (i % 6) * 19 + (Math.floor(i / 6) % 2) * 6;
        const y = 164 - Math.floor(i / 6) * 20;
        return <g key={i} transform={`rotate(${((i * 47) % 50) - 25} ${x} ${y})`}><rect x={x - 9} y={y - 6} width="18" height="12" rx="2" fill={colors[i % 5]} /><path d={`M${x} ${y + 3}l-3-3q0-3 3-1 3-2 3 1Z`} fill="#e11d48" /></g>;
      })}
      <rect x="26" y="20" width="108" height="24" rx="6" fill="#c98a5b" />
      <path d="M26 50h108" stroke="#e11d48" strokeWidth="5" />
      <path d="M80 50q-16-14-18 0t18 0q2 14 18 0t-18 0Z" fill="#e11d48" />
    </svg>
  );
}

function Play({ s, set, onBack }: { s: SurpriseView; set: (s: SurpriseView) => void } & Back) {
  const { toast } = useToast();
  const { partnerName } = useIkimizStore();
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<{ o: string[]; q: string; photo: string; pick: number; right: number; note: string } | null>(null);
  const step = async (pick: number | null) => {
    if (busy) return;
    setBusy(true);
    try {
      const n = s.kind === "kavanoz" ? 0 : s.answers.length;
      const next = (await api<{ surprise: SurpriseView }>("/api/surprises", { method: "PATCH", body: JSON.stringify({ id: s.id, step: n, pick }) })).surprise;
      if (s.kind !== "kavanoz" && next.kind !== "kavanoz" && pick !== null) {
        const q = s.kind === "kedi" ? { ...s.questions[n], photo: "" } : s.current!;
        const a = next.answers[n];
        setShown({ ...q, pick, right: a.right, note: "note" in a ? (a.note as string) : "" });
      }
      set(next);
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Olmadı, tekrar dene", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  if (s.kind === "kavanoz")
    return (
      <GameShell title="Aşk Kavanozu" onBack={onBack}>
        <Jar total={s.total} opened={s.opened.length} />
        {!s.mine && (
          <Button className="mx-auto flex" size="lg" disabled={!s.today || busy} onClick={() => void step(null)}>
            {s.today ? "Bugünün notunu aç" : s.done ? "Bütün notları açtın" : "Yarın yeni bir not var"}
          </Button>
        )}
        {s.mine && <p className="text-center text-sm text-muted-foreground">{partnerName()} {s.opened.length} not açtı, {s.total - s.opened.length} not kaldı.</p>}
        {[...s.opened].reverse().map((n) => (
          <Card key={n.day}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{new Date(`${n.day}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</p>
              <p className="whitespace-pre-wrap font-medium">{n.text}</p>
            </CardContent>
          </Card>
        ))}
      </GameShell>
    );

  const i = s.answers.length;
  const cur = shown ?? (s.kind === "kedi" ? (s.done || s.mine ? null : { ...s.questions[i], photo: "" }) : s.current);
  const free = s.kind === "kedi" && s.score >= CAT_GOAL;
  return (
    <GameShell title={INFO[s.kind].title} onBack={onBack}>
      {s.kind === "kedi" && (
        <div className="flex flex-col items-center gap-2">
          <Art name={free ? "kedi-ozgur" : "kedi-kafes"} className="h-32 w-32" />
          <div className="flex gap-1.5">
            {range(CAT_GOAL).map((k) => <span key={k} className={cn("h-2.5 w-6 rounded-full", k < s.score ? "bg-emerald-600" : "bg-muted")} />)}
          </div>
        </div>
      )}
      {cur ? (
        <Card>
          <CardContent className="space-y-4 p-5 text-center">
            <ProgressPill current={shown ? i : i + 1} total={s.total} />
            { }
            {cur.photo && <img src={cur.photo} alt="Birlikte bir anınız" className="mx-auto max-h-80 rounded-xl" />}
            <p className="font-display text-xl font-bold">{cur.q}</p>
            <Choices options={cur.o} picked={shown?.pick ?? null} answer={shown?.right ?? null} onPick={(k) => void step(k)} />
            {shown?.note && <p className="rounded-xl bg-primary/10 p-3 text-sm">{shown.note}</p>}
            {shown && <Button onClick={() => setShown(null)}>{s.done ? "Sonucu gör" : "Devam"}</Button>}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            {s.done ? (
              <>
                <p className="font-display text-3xl font-bold">{s.score}/{s.total} doğru</p>
                {s.kind === "kedi" && <p className="text-sm">{free ? "Kafes açıldı, kedi özgür." : `Kedi içeride kaldı. ${CAT_GOAL} doğru gerekiyordu.`}</p>}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{partnerName()} {i}/{s.total} soruyu cevapladı, {s.score} doğru.</p>
            )}
          </CardContent>
        </Card>
      )}
      {!cur && s.kind === "hatira" && (
        <div className="grid grid-cols-2 gap-3">
          {s.answers.map((a, k) => (
            <div key={k} className="space-y-1">
              { }
              <img src={a.photo} alt="" className={cn("aspect-square w-full rounded-xl object-cover", a.pick !== a.right && "opacity-50")} />
              <p className="text-xs">{a.note || (a.pick === a.right ? "" : "Bu anıyı kaçırdın")}</p>
            </div>
          ))}
        </div>
      )}
    </GameShell>
  );
}

interface DraftQ { q: string; o: string[]; a: number }
export function QuestionEditor({ v, onChange, no, onRemove }: { v: DraftQ; onChange: (v: DraftQ) => void; no: number; onRemove?: () => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">{no}.</span>
        <Input value={v.q} maxLength={160} onChange={(e) => onChange({ ...v, q: e.target.value })} placeholder="Soru" aria-label={`${no}. soru`} />
        {onRemove && <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Soruyu sil"><Trash2 className="h-4 w-4" /></Button>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {v.o.map((o, k) => (
          <div key={k} className={cn("flex items-center gap-1 rounded-lg border pl-2", v.a === k && "border-emerald-500 bg-emerald-500/10")}>
            <input type="radio" checked={v.a === k} onChange={() => onChange({ ...v, a: k })} aria-label={`${no}. sorunun doğrusu ${k + 1}. seçenek`} className="accent-emerald-600" />
            <Input value={o} maxLength={60} onChange={(e) => onChange({ ...v, o: v.o.map((x, n) => (n === k ? e.target.value : x)) })} placeholder={`${k + 1}. seçenek`} className="border-0 bg-transparent px-2 shadow-none" aria-label={`${no}. soru ${k + 1}. seçenek`} />
          </div>
        ))}
      </div>
    </div>
  );
}
/** Boş bırakılan seçenekler çıkarılır; doğru cevabın yeri korunur */
export function cleanQuestion(v: DraftQ): DraftQ {
  const right = v.o[v.a]?.trim();
  const o = v.o.map((x) => x.trim()).filter(Boolean);
  return { q: v.q.trim(), o, a: right ? o.indexOf(right) : 9 };
}

function Create({ kind, onBack }: { kind: Kind } & Back) {
  const { toast } = useToast();
  const { partnerName } = useIkimizStore();
  const [days, setDays] = useState(7);
  const [notes, setNotes] = useState<string[]>(() => range(30).map(() => ""));
  const [qs, setQs] = useState<DraftQ[]>(() => KEDI_SORULAR.map((q) => ({ ...q, a: 0 })));
  const [items, setItems] = useState<{ photo: string; q: DraftQ; note: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const body =
      kind === "kavanoz" ? { kind, notes: notes.slice(0, days) } : kind === "kedi" ? { kind, questions: qs.map(cleanQuestion) } : { kind, items: items.map((x) => ({ ...x, q: cleanQuestion(x.q) })) };
    setBusy(true);
    try {
      await api("/api/surprises", { method: "POST", body: JSON.stringify(body) });
      toast({ title: "Sürprizin hazır", description: `${partnerName()} haberdar edildi.` });
      onBack();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Kaydedilemedi", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  const addPhotos = async (files: FileList | null) => {
    for (const f of [...(files ?? [])].slice(0, 10 - items.length)) {
      try {
        const photo = await compressImage(f, 640);
        setItems((x) => [...x, { photo, q: { q: "Burası neresi?", o: ["", "", "", ""], a: 0 }, note: "" }]);
      } catch {
        toast({ title: "Bu fotoğraf açılamadı", description: f.name, variant: "destructive" });
      }
    }
  };
  const ready = kind === "kavanoz" ? notes.slice(0, days).every((n) => n.trim()) : kind === "kedi" ? true : items.length >= 3;
  return (
    <GameShell title={INFO[kind].title} desc={kind === "kedi" ? "Her soruda senin için doğru olanı işaretle, istediğini değiştir." : undefined} onBack={onBack}>
      {kind === "kavanoz" && (
        <>
          <div className="grid grid-cols-3 gap-2">
            {[7, 14, 30].map((n) => <Button key={n} variant={days === n ? "default" : "outline"} onClick={() => setDays(n)}>{n} gün</Button>)}
          </div>
          <div className="space-y-2">
            {range(days).map((i) => (
              <Input key={i} value={notes[i]} maxLength={300} onChange={(e) => setNotes(notes.map((x, k) => (k === i ? e.target.value : x)))} placeholder={`${i + 1}. gün: ${["Sende en sevdiğim şey...", "Bugün sana sarılmak istiyorum çünkü...", "Hiç unutmadığım anımız..."][i % 3]}`} aria-label={`${i + 1}. günün notu`} />
            ))}
          </div>
        </>
      )}
      {kind === "kedi" && qs.map((q, i) => (
        <Card key={i}><CardContent className="p-4"><QuestionEditor no={i + 1} v={q} onChange={(v) => setQs(qs.map((x, k) => (k === i ? v : x)))} /></CardContent></Card>
      ))}
      {kind === "hatira" && (
        <>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-sm font-medium hover:bg-muted">
            <ImagePlus className="h-5 w-5 text-primary" />
            Fotoğraf ekle ({items.length}/10, en az 3)
            <input type="file" accept="image/*" multiple className="sr-only" disabled={items.length >= 10} onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
          </label>
          {items.map((it, i) => {
            const set = (p: Partial<typeof it>) => setItems((x) => x.map((y, k) => (k === i ? { ...y, ...p } : y)));
            return (
              <Card key={i}>
                <CardContent className="space-y-3 p-4">
                  { }
                  <img src={it.photo} alt={`${i + 1}. fotoğraf`} className="max-h-56 rounded-xl" />
                  <QuestionEditor no={i + 1} v={it.q} onChange={(q) => set({ q })} onRemove={() => setItems(items.filter((_, k) => k !== i))} />
                  <Input value={it.note} maxLength={200} onChange={(e) => set({ note: e.target.value })} placeholder="Doğru bilirse açılacak not" aria-label={`${i + 1}. not`} />
                </CardContent>
              </Card>
            );
          })}
        </>
      )}
      <Button className="w-full" size="lg" disabled={!ready || busy} onClick={() => void save()}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {ready ? `${partnerName()} için gönder` : kind === "kavanoz" ? "Bütün notları doldur" : "En az 3 fotoğraf ekle"}
      </Button>
    </GameShell>
  );
}
