"use client";

// Arkadaşların bağlantıyla açtığı sayfa; üyelik istemez

import { useCallback, useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { BrandMark } from "@/components/ikimiz/heart-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { type PageView, YEAR_AWARDS, YEAR_MIN, YEAR_TYPES } from "@/lib/shared-page";
import { cn } from "@/lib/utils";
import { CakeSvg, ORNAMENT_ART, TreeSvg } from "./scenes";

type Own = { score: number; key: number[] } | null;
type Send = (author: string, entry: object) => Promise<boolean>;
type P<K extends PageView["kind"]> = { v: Extract<PageView, { kind: K }>; owner: boolean; send: Send; sent: boolean; busy: boolean };

export function PublicPage({ id }: { id: string }) {
  const [data, setData] = useState<{ owner: boolean; page: PageView } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [own, setOwn] = useState<Own>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    api<{ owner: boolean; page: PageView }>(`/api/p/${id}`).then(setData).catch((e) => setErr(e instanceof Error ? e.message : "Açılamadı"));
  }, [id]);
  useEffect(load, [load]);
  const send: Send = async (author, entry) => {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ owner: boolean; page: PageView; own: Own }>(`/api/p/${id}`, { method: "POST", body: JSON.stringify({ author, entry }) });
      setData(r);
      setOwn(r.own);
      setSent(true);
      return true;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gönderilemedi");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const remove = async (entry: string) => {
    if (!window.confirm("Bu kayıt silinsin mi?")) return;
    await api(`/api/p/${id}?entry=${entry}`, { method: "DELETE" }).catch(() => {});
    load();
  };
  const v = data?.page;
  const common = { owner: !!data?.owner, send, sent, busy };
  return (
    <main className="mx-auto min-h-dvh max-w-lg space-y-5 px-4 py-6">
      <a href="/" className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><BrandMark className="h-6 w-6" />İkimiz</a>
      {!v && !err && <Loader2 className="mx-auto my-20 h-6 w-6 animate-spin text-primary" />}
      {!v && err && <Card><CardContent className="space-y-3 p-8 text-center"><Art name="yuz-ozleyen" className="mx-auto h-16 w-16" /><p>{err}</p></CardContent></Card>}
      {v?.kind === "agac" && <Tree v={v} {...common} remove={remove} />}
      {v?.kind === "pasta" && <Cake v={v} {...common} remove={remove} />}
      {v?.kind === "yil" && <Year v={v} {...common} remove={remove} />}
      {v?.kind === "enler" && <Best v={v} {...common} />}
      {v?.kind === "test" && <Quiz v={v} {...common} own={own} />}
      {v && err && <p role="alert" className="text-center text-sm text-destructive">{err}</p>}
      {v && <p className="text-center text-xs text-muted-foreground">Sen de kendi sayfanı <a href="/" className="font-semibold text-primary underline">İkimiz</a> ile hazırla.</p>}
    </main>
  );
}

const Title = ({ children, sub }: { children: React.ReactNode; sub?: string }) => (
  <div className="text-center"><h1 className="font-display text-2xl font-bold">{children}</h1>{sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}</div>
);
const Thanks = ({ children }: { children: React.ReactNode }) => (
  <Card className="border-primary/40 bg-primary/5"><CardContent className="flex items-center gap-3 p-4 text-sm font-medium"><Art name="kalp" className="h-9 w-9" />{children}</CardContent></Card>
);
function Notes({ items, remove }: { items: { id: string; author: string; note: string | null }[]; remove: (id: string) => void }) {
  return (
    <div className="space-y-2">
      {items.map((x) => (
        <Card key={x.id}><CardContent className="flex items-center gap-3 p-3 text-sm"><span className="min-w-0 flex-1 break-words"><b>{x.author}</b>{x.note && `: ${x.note}`}</span><Button variant="ghost" size="icon" onClick={() => remove(x.id)} aria-label={`${x.author} kaydını sil`}><Trash2 className="h-4 w-4" /></Button></CardContent></Card>
      ))}
    </div>
  );
}

function Tree({ v, owner, send, sent, busy, remove }: P<"agac"> & { remove: (id: string) => void }) {
  const [icon, setIcon] = useState(0);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [author, setAuthor] = useState("");
  const [note, setNote] = useState("");
  const add = !owner && !sent;
  return (
    <>
      <Title sub={v.note || (add ? "Bir süs seç, ağaçta yerine dokun." : undefined)}>{v.name} için ağaç</Title>
      <div
        className={cn("relative aspect-[100/130] w-full overflow-hidden rounded-3xl", add && "cursor-crosshair")}
        onClick={(e) => {
          if (!add) return;
          const r = e.currentTarget.getBoundingClientRect();
          setAt({ x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10 });
        }}
      >
        <TreeSvg />
        {v.items.map((i) => (
          <span key={i.id} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${i.x}%`, top: `${i.y}%` }}>
            <Art name={ORNAMENT_ART[i.icon]} className="h-8 w-8" />
            <span className="max-w-16 truncate rounded bg-black/40 px-1 text-[9px] text-white">{i.author}</span>
          </span>
        ))}
        {add && at && <span className="absolute -translate-x-1/2 -translate-y-1/2 animate-bounce" style={{ left: `${at.x}%`, top: `${at.y}%` }}><Art name={ORNAMENT_ART[icon]} className="h-9 w-9" /></span>}
      </div>
      {add && (
        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="grid grid-cols-5 gap-2">
              {ORNAMENT_ART.map((a, i) => <button key={a} type="button" onClick={() => setIcon(i)} aria-label={`Süs ${i + 1}`} aria-pressed={icon === i} className={cn("flex justify-center rounded-xl border p-2", icon === i && "border-primary bg-primary/10")}><Art name={a} className="h-8 w-8" /></button>)}
            </div>
            <Input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} placeholder="Adın" aria-label="Adın" />
            <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder={`Not (yalnızca ${v.name} okur)`} aria-label="Not" />
            <Button className="w-full" disabled={!at || !author.trim() || busy} onClick={() => void send(author, { icon, ...at, note })}>{at ? "Süsü as" : "Önce ağaçta yerini seç"}</Button>
          </CardContent>
        </Card>
      )}
      {sent && <Thanks>Süsün ağaçta. {v.name} notunu görecek.</Thanks>}
      {owner && <Notes items={v.items} remove={remove} />}
    </>
  );
}

function Cake({ v, owner, send, sent, busy, remove }: P<"pasta"> & { remove: (id: string) => void }) {
  const [author, setAuthor] = useState("");
  const [note, setNote] = useState("");
  return (
    <>
      <Title sub={v.note || `${v.wishes.length} mum yanıyor`}>{v.name} için pasta</Title>
      <CakeSvg base={v.base} cream={v.cream} top={v.top} candles={v.wishes.length} />
      {!owner && !sent && (
        <Card>
          <CardContent className="space-y-3 p-4">
            <Input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} placeholder="Adın" aria-label="Adın" />
            <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder={`Dileğin (yalnızca ${v.name} okur)`} aria-label="Dileğin" />
            <Button className="w-full" disabled={!author.trim() || !note.trim() || busy} onClick={() => void send(author, { note })}>Mum dik</Button>
          </CardContent>
        </Card>
      )}
      {sent && <Thanks>Mumun yandı.</Thanks>}
      {owner ? <Notes items={v.wishes} remove={remove} /> : v.wishes.length > 0 && <p className="text-center text-sm text-muted-foreground">{v.wishes.map((w) => w.author).join(", ")}</p>}
    </>
  );
}

function Pick({ label, list, value, set }: { label: string; list: string[]; value: number | null; set: (n: number) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      <div className="grid grid-cols-2 gap-2">{list.map((t, i) => <Button key={t} type="button" variant={value === i ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal py-2 text-xs" onClick={() => set(i)}>{t}</Button>)}</div>
    </div>
  );
}

function Year({ v, owner, send, sent, busy, remove }: P<"yil"> & { remove: (id: string) => void }) {
  const [author, setAuthor] = useState("");
  const [type, setType] = useState<number | null>(null);
  const [award, setAward] = useState<number | null>(null);
  const [word, setWord] = useState("");
  const [note, setNote] = useState("");
  return (
    <>
      <Title sub={owner ? undefined : "Yılını nasıl geçirdi? Sen anlat."}>{v.name}, {v.year}</Title>
      {!owner && !sent && (
        <Card>
          <CardContent className="space-y-4 p-4">
            <Pick label={`${v.name} için bu yıl neye benziyordu?`} list={YEAR_TYPES} value={type} set={setType} />
            <Pick label="Hangi ödülü hak etti?" list={YEAR_AWARDS} value={award} set={setAward} />
            <Input value={word} onChange={(e) => setWord(e.target.value)} maxLength={20} placeholder="Yılını tek kelimeyle anlat" aria-label="Tek kelime" />
            <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Not (isteğe bağlı)" aria-label="Not" />
            <Input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} placeholder="Adın" aria-label="Adın" />
            <Button className="w-full" disabled={type === null || award === null || !word.trim() || !author.trim() || busy} onClick={() => void send(author, { type, award, word, note })}>Gönder</Button>
          </CardContent>
        </Card>
      )}
      {sent && <Thanks>{v.name} cevabını görecek.</Thanks>}
      {owner && !v.entries && <Card><CardContent className="space-y-2 p-6 text-center"><Art name="mektup" className="mx-auto h-16 w-16" /><p className="font-semibold">{v.count} cevap geldi</p><p className="text-sm text-muted-foreground">Zarflar {YEAR_MIN} cevapta açılır.</p></CardContent></Card>}
      {v.entries && (
        <>
          <p className="text-center font-display text-xl font-bold">{v.entries.map((e) => e.word).join(", ")}</p>
          {v.entries.map((e) => (
            <Card key={e.id}><CardContent className="flex items-start gap-3 p-4 text-sm"><span className="min-w-0 flex-1 break-words"><b className="block font-display text-lg">{e.word}</b>{YEAR_TYPES[e.type]}. Ödülün: {YEAR_AWARDS[e.award].toLocaleLowerCase("tr-TR")}.{e.note && <span className="mt-1 block">{e.note}</span>}<span className="mt-1 block text-xs text-muted-foreground">{e.author}</span></span><Button variant="ghost" size="icon" onClick={() => remove(e.id)} aria-label={`${e.author} cevabını sil`}><Trash2 className="h-4 w-4" /></Button></CardContent></Card>
          ))}
        </>
      )}
    </>
  );
}

function Best({ v, send, sent, busy }: P<"enler">) {
  const [who, setWho] = useState<string | null>(null);
  const [votes, setVotes] = useState<(number | null)[]>(() => v.awards.map(() => null));
  const [open, setOpen] = useState<number[]>([]);
  const left = v.people.filter((p) => !v.voted.includes(p));
  if (v.results)
    return (
      <>
        <Title sub="Zarfa dokun, kazananı gör.">{v.title}</Title>
        <div className="grid grid-cols-2 gap-3">
          {v.results.map((r, i) => (
            <button key={r.award} type="button" onClick={() => setOpen([...open, i])} className={cn("flex min-h-36 flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center", open.includes(i) ? "border-amber-400 bg-amber-400/10" : "bg-card")}>
              <Art name={open.includes(i) ? "kupa" : "mektup"} className="h-12 w-12" />
              <span className="text-xs text-muted-foreground">{r.award}</span>
              {open.includes(i) && <b>{r.winners.join(", ")}<span className="block text-xs font-normal">{r.votes} oy</span></b>}
            </button>
          ))}
        </div>
      </>
    );
  return (
    <>
      <Title sub={`Oylar gizli. Bekleyen: ${left.join(", ")}`}>{v.title}</Title>
      {sent ? (
        <Thanks>Oyun kaydedildi. Herkes oy verince zarflar açılır.</Thanks>
      ) : !who ? (
        <Card><CardContent className="space-y-3 p-4"><p className="font-semibold">Sen kimsin?</p><div className="grid grid-cols-2 gap-2">{left.map((p) => <Button key={p} variant="outline" onClick={() => setWho(p)}>{p}</Button>)}</div></CardContent></Card>
      ) : (
        <>
          {v.awards.map((a, i) => <Card key={a}><CardContent className="p-4"><Pick label={a} list={v.people} value={votes[i]} set={(n) => setVotes(votes.map((x, k) => (k === i ? n : x)))} /></CardContent></Card>)}
          <Button className="w-full" size="lg" disabled={votes.includes(null) || busy} onClick={() => void send(who, { votes })}>{who} olarak oy ver</Button>
        </>
      )}
    </>
  );
}

function Quiz({ v, owner, send, sent, busy, own }: P<"test"> & { own: Own }) {
  const [author, setAuthor] = useState("");
  const [a, setA] = useState<(number | null)[]>(() => v.questions.map(() => null));
  return (
    <>
      <Title sub={`${v.questions.length} soru`}>{v.title}</Title>
      {own && <Card className="border-primary/40 bg-primary/5"><CardContent className="space-y-1 p-6 text-center"><Art name={own.score * 2 >= v.questions.length ? "kupa" : "yuz-dusunen"} className="mx-auto h-16 w-16" /><p className="font-display text-3xl font-bold">{own.score}/{v.questions.length}</p></CardContent></Card>}
      {!owner && v.questions.map((q, i) => (
        <Card key={i}>
          <CardContent className="space-y-2 p-4">
            <p className="font-semibold">{i + 1}. {q.q}</p>
            {q.o.map((o, k) => (
              <button key={o} type="button" disabled={sent} onClick={() => setA(a.map((x, n) => (n === i ? k : x)))} aria-pressed={a[i] === k} className={cn("min-h-11 w-full rounded-xl border px-3 text-left text-sm", a[i] === k && "border-primary bg-primary/10", own && own.key[i] === k && "border-emerald-500 bg-emerald-500/10", own && a[i] === k && own.key[i] !== k && "border-rose-500 bg-rose-500/10")}>{o}</button>
            ))}
          </CardContent>
        </Card>
      ))}
      {!owner && !sent && (
        <Card><CardContent className="space-y-3 p-4"><Input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} placeholder="Adın" aria-label="Adın" /><Button className="w-full" disabled={a.includes(null) || !author.trim() || busy} onClick={() => void send(author, { answers: a })}>Bitir ve puanımı gör</Button></CardContent></Card>
      )}
      {v.board.length > 0 && (
        <Card><CardContent className="space-y-1.5 p-4"><p className="font-semibold">Puan tablosu</p>{v.board.map((b, i) => <p key={i} className="flex justify-between text-sm"><span>{i + 1}. {b.author}</span><b className="tabular-nums">{b.score}</b></p>)}</CardContent></Card>
      )}
    </>
  );
}
