"use client";

// Anketler, öneriler ve arkadaşlarla paylaşılan sayfaların hazırlanması

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Loader2, Plus, Share2, Shuffle, Trash2 } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { GameShell } from "@/components/ikimiz/games/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import type { ArtName } from "@/lib/art/art";
import { POLLS } from "@/lib/content/polls";
import { SUGGEST, type Suggestion } from "@/lib/content/suggest";
import { pick, sum } from "@/lib/play/types";
import type { PageKind } from "@/lib/shared-page";
import { useIkimizStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { type Back, ShareRow, useShare } from "./kit";
import { CAKE_BASES, CAKE_CREAMS, CAKE_TOPS, CakeSvg } from "./scenes";
import { cleanQuestion, QuestionEditor } from "./surprises";

// ---------- Anketler ----------

interface Vote { pollId: string; choice: number; partner: number | null; counts: number[] }

export function PollsPage({ onBack }: Back) {
  const { toast } = useToast();
  const { partnerName, couple } = useIkimizStore();
  const [votes, setVotes] = useState<Vote[] | null>(null);
  const load = useCallback(() => api<{ votes: Vote[] }>("/api/polls").then((r) => setVotes(r.votes)).catch(() => setVotes([])), []);
  useEffect(() => void load(), [load]);
  const vote = async (pollId: string, choice: number) => {
    try {
      await api("/api/polls", { method: "POST", body: JSON.stringify({ pollId, choice }) });
      await load();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Oy verilemedi", variant: "destructive" });
    }
  };
  return (
    <GameShell title="Anketler" desc="Oyunu ver, İkimiz'deki herkesin ve partnerinin ne dediğini gör." onBack={onBack}>
      {!votes ? (
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" />
      ) : (
        POLLS.map((p) => {
          const v = votes.find((x) => x.pollId === p.id);
          const total = v ? sum(v.counts) : 0;
          return (
            <Card key={p.id}>
              <CardContent className="space-y-3 p-4">
                <p className="font-semibold">{p.q}</p>
                {p.o.map((o, i) => {
                  const pct = v && total ? Math.round((v.counts[i] / total) * 100) : 0;
                  return (
                    <button key={o} onClick={() => void vote(p.id, i)} className={cn("relative flex min-h-11 w-full items-center justify-between overflow-hidden rounded-xl border px-3 text-left text-sm", v?.choice === i && "border-primary")}>
                      {v && <span className="absolute inset-y-0 left-0 bg-primary/15" style={{ width: `${pct}%` }} />}
                      <span className="relative">{o}</span>
                      {v && <span className="relative text-xs tabular-nums text-muted-foreground">{v.partner === i && `${partnerName()} · `}%{pct}</span>}
                    </button>
                  );
                })}
                {v && <p className="text-xs text-muted-foreground">{total} oy{couple?.partner && v.partner === null && `. ${partnerName()} henüz oy vermedi`}</p>}
              </CardContent>
            </Card>
          );
        })
      )}
    </GameShell>
  );
}

// ---------- Öneriler ----------

export function SuggestPage({ onBack }: Back) {
  const [cat, setCat] = useState(SUGGEST[0]);
  const [tag, setTag] = useState<string | null>(null);
  const [one, setOne] = useState<Suggestion | null>(null);
  const tags = [...new Set(cat.items.flatMap((i) => i.tags))];
  const items = cat.items.filter((i) => !tag || i.tags.includes(tag));
  return (
    <GameShell title="Ne Yapsak?" desc="Film, dizi, etkinlik ve evde randevu fikirleri." onBack={onBack}>
      <div className="grid grid-cols-2 gap-2">
        {SUGGEST.map((s) => (
          <button key={s.id} onClick={() => { setCat(s); setTag(null); setOne(null); }} aria-pressed={cat.id === s.id} className={cn("flex items-center gap-3 rounded-2xl border bg-card p-3 text-left text-sm font-semibold", cat.id === s.id && "border-primary bg-primary/5")}>
            <Art name={s.art} className="h-9 w-9" />
            {s.title}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((t) => <Button key={t} size="sm" variant={tag === t ? "default" : "outline"} onClick={() => setTag(tag === t ? null : t)}>{t}</Button>)}
      </div>
      <Button className="w-full" onClick={() => setOne(pick(items.filter((i) => i !== one).length ? items.filter((i) => i !== one) : items, Math.random))}>
        <Shuffle className="h-4 w-4" />
        Bizim yerimize seç
      </Button>
      {one && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="space-y-3 p-5 text-center">
            <p className="font-display text-xl font-bold">{one.t}</p>
            <p className="text-sm">{one.d}</p>
            <ShareRow text={`Bugün bunu yapalım mı: ${one.t}. ${one.d}`} />
          </CardContent>
        </Card>
      )}
      <div className="grid gap-2">
        {items.map((i) => (
          <Card key={i.t}>
            <CardContent className="p-4">
              <p className="font-semibold">{i.t}</p>
              <p className="text-sm text-muted-foreground">{i.d}</p>
              <p className="mt-1 text-xs text-primary">{i.tags.join(", ")}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </GameShell>
  );
}

// ---------- Paylaşılan sayfalar ----------

export const PAGES: Record<PageKind, { title: string; art: ArtName; desc: string; how: string }> = {
  agac: { title: "Ağacımı Süsle", art: "agac", desc: "Bağlantını gönder, sevdiklerin ağacına süs ve not assın.", how: "Notları yalnızca sen okursun. Sayfa 45 gün açık kalır." },
  pasta: { title: "Pastamı Süsle", art: "pasta", desc: "Pastanı tasarla, herkes bir mum dikip dilek yazsın.", how: "Dilekleri yalnızca sen okursun. Sayfa 30 gün açık kalır." },
  yil: { title: "Yılımı Anlat", art: "mikrofon", desc: "Arkadaşların senin yılını anlatsın.", how: "Cevaplar üç kişi yazınca açılır. Sayfa 30 gün açık kalır." },
  enler: { title: "Grubun Enleri", art: "tac", desc: "Ödülleri belirle, grup gizlice oylasın.", how: "Herkes oy verince zarflar açılır. Sayfa 14 gün açık kalır." },
  test: { title: "Kendi Testini Yap", art: "test", desc: "Kendinle ilgili test hazırla, arkadaşların çözsün.", how: "Sonuçlar puan tablosunda görünür. Sayfa 90 gün açık kalır." },
};

interface Mine { id: string; kind: PageKind; title: string; count: number; expiresAt: string }

export function SharePage({ kind, onBack }: Back & { kind: PageKind }) {
  const { toast } = useToast();
  const share = useShare();
  const [mine, setMine] = useState<Mine[]>([]);
  const [create, setCreate] = useState(false);
  const info = PAGES[kind];
  const load = useCallback(() => {
    api<{ pages: Mine[] }>("/api/pages").then((r) => setMine(r.pages.filter((p) => p.kind === kind))).catch(() => {});
  }, [kind]);
  useEffect(load, [load]);
  const save = async (data: object) => {
    try {
      const { id } = await api<{ id: string }>("/api/pages", { method: "POST", body: JSON.stringify({ kind, ...data }) });
      setCreate(false);
      load();
      await share(info.title, `${location.origin}/p/${id}`);
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Oluşturulamadı", variant: "destructive" });
    }
  };
  if (create) return <GameShell title={info.title} onBack={() => setCreate(false)}><PageForm kind={kind} save={save} /></GameShell>;
  return (
    <GameShell title={info.title} desc={info.desc} onBack={onBack}>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
          <Art name={info.art} className="h-24 w-24" />
          <p className="text-sm text-muted-foreground">{info.how} Bağlantıyı bilen herkes açabilir.</p>
          <Button onClick={() => setCreate(true)}>Yeni hazırla</Button>
        </CardContent>
      </Card>
      {mine.map((p) => (
        <Card key={p.id}>
          <CardContent className="space-y-3 p-4">
            <div>
              <p className="font-semibold">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.count} kişi katıldı, {new Date(p.expiresAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} gününe kadar açık</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => void share(info.title, `${location.origin}/p/${p.id}`)}><Share2 className="h-4 w-4" />Gönder</Button>
              <Button size="sm" variant="outline" asChild><a href={`/p/${p.id}`} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" />Aç</a></Button>
              <Button
                size="sm"
                variant="ghost"
                className="ml-auto"
                aria-label="Sil"
                onClick={async () => {
                  if (!window.confirm("Sayfa ve gelen yanıtlar silinsin mi?")) return;
                  await api(`/api/pages?id=${p.id}`, { method: "DELETE" }).catch(() => {});
                  load();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </GameShell>
  );
}

const AWARDS = ["En komik", "En geç kalan", "En iyi dost", "En çok uyuyan", "En maceracı", "En çok telefona bakan", "En iyi yemek yapan"];

function PageForm({ kind, save }: { kind: PageKind; save: (d: object) => Promise<void> }) {
  const { me } = useIkimizStore();
  const [name, setName] = useState(me?.name ?? "");
  const [note, setNote] = useState("");
  const [title, setTitle] = useState("");
  const [cake, setCake] = useState({ base: 0, cream: 0, top: 0 });
  const [people, setPeople] = useState<string[]>([me?.name ?? "", "", ""]);
  const [awards, setAwards] = useState<string[]>(AWARDS.slice(0, 5));
  const [qs, setQs] = useState(() => [0, 1, 2].map(() => ({ q: "", o: ["", "", "", ""], a: 0 })));
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    await save(
      kind === "agac" ? { name, note } : kind === "pasta" ? { name, note, ...cake } : kind === "yil" ? { name, year: new Date().getMonth() < 6 ? new Date().getFullYear() - 1 : new Date().getFullYear() }
        : kind === "enler" ? { title, people: people.map((p) => p.trim()).filter(Boolean), awards: awards.map((a) => a.trim()).filter(Boolean) } : { title, questions: qs.map(cleanQuestion) }
    );
    setBusy(false);
  };
  const lines = (label: string, list: string[], set: (l: string[]) => void, max: number, limit: number) => (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      {list.map((v, i) => <Input key={i} value={v} maxLength={limit} onChange={(e) => set(list.map((x, k) => (k === i ? e.target.value : x)))} aria-label={`${label} ${i + 1}`} placeholder={`${i + 1}.`} />)}
      {list.length < max && <Button variant="outline" size="sm" onClick={() => set([...list, ""])}><Plus className="h-4 w-4" />Ekle</Button>}
    </div>
  );
  const swatch = (label: string, key: keyof typeof cake, list: { t: string; c: string }[]) => (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold">{label}: {list[cake[key]].t}</p>
      <div className="flex gap-2">
        {list.map((x, i) => <button key={x.t} type="button" aria-label={x.t} aria-pressed={cake[key] === i} onClick={() => setCake({ ...cake, [key]: i })} className={cn("h-10 w-10 rounded-full border-2", cake[key] === i ? "border-primary ring-2 ring-primary/30" : "border-border")} style={{ background: x.c }} />)}
      </div>
    </div>
  );
  return (
    <div className="space-y-4">
      {kind === "pasta" && <CakeSvg {...cake} candles={3} />}
      {(kind === "agac" || kind === "pasta" || kind === "yil") && <label className="block space-y-1 text-sm font-semibold">{kind === "yil" ? "Kimin yılı?" : "Kimin için?"}<Input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} /></label>}
      {(kind === "agac" || kind === "pasta") && <label className="block space-y-1 text-sm font-semibold">Karşılama yazısı (isteğe bağlı)<Input value={note} maxLength={140} onChange={(e) => setNote(e.target.value)} placeholder="Hoş geldin, bana bir iz bırak" /></label>}
      {kind === "pasta" && <>{swatch("Kek", "base", CAKE_BASES)}{swatch("Krema", "cream", CAKE_CREAMS)}{swatch("Süs", "top", CAKE_TOPS)}</>}
      {(kind === "enler" || kind === "test") && <label className="block space-y-1 text-sm font-semibold">Başlık<Input value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "enler" ? "Lise tayfası 2026" : "Beni ne kadar tanıyorsun?"} /></label>}
      {kind === "enler" && <>{lines("Gruptakiler", people, setPeople, 15, 20)}{lines("Ödüller", awards, setAwards, 15, 60)}</>}
      {kind === "test" && (
        <>
          {qs.map((q, i) => <Card key={i}><CardContent className="p-4"><QuestionEditor no={i + 1} v={q} onChange={(v) => setQs(qs.map((x, k) => (k === i ? v : x)))} onRemove={qs.length > 3 ? () => setQs(qs.filter((_, k) => k !== i)) : undefined} /></CardContent></Card>)}
          {qs.length < 20 && <Button variant="outline" size="sm" onClick={() => setQs([...qs, { q: "", o: ["", "", "", ""], a: 0 }])}><Plus className="h-4 w-4" />Soru ekle</Button>}
        </>
      )}
      <Button className="w-full" size="lg" disabled={busy} onClick={() => void submit()}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Oluştur ve bağlantıyı al</Button>
    </div>
  );
}
