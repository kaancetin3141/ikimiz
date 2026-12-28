"use client";

// Tahmin ve yazma oyunlarının ekranları

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { KekleView } from "@/lib/play/kekle";
import type { TahminView } from "@/lib/play/tahmin";
import type { YaziView } from "@/lib/play/yazi";
import { cn } from "@/lib/utils";
import { ScoreRow, Status } from "./pieces";
import type { BoardProps } from "./play-table";

const Head = ({ no, total, note }: { no: number; total: number; note?: string }) => (
  <p className="text-center text-xs text-muted-foreground">
    {no}/{total}
    {note && ` · ${note}`}
  </p>
);

export function TahminBoard({ v, names, seat, busy, send }: BoardProps<TahminView, unknown>) {
  const o = names[1 - seat];
  const target = v.iAmTarget ? names[seat] : o;
  const guesser = v.iAmTarget ? o : names[seat];
  return (
    <div className="space-y-4">
      <ScoreRow items={[{ name: names[seat], value: v.score[0] }, { name: o, value: v.score[1] }]} />
      <Card className="bg-gradient-to-br from-primary/10 to-transparent">
        <CardContent className="space-y-3 p-5">
          <Head no={v.no} total={v.total} />
          <p className="text-center text-sm font-semibold text-primary">
            {v.reveal ? "Cevaplar açıldı" : v.iAmTarget ? "Kendi cevabını seç" : `Sence ${o} hangisini seçer?`}
          </p>
          <p className="text-center font-display text-xl font-bold leading-snug">{v.q}</p>
          <div className="grid gap-2">
            {v.o.map((text, i) => (
              <button
                key={text}
                disabled={busy || v.myPick !== null}
                onClick={() => send({ t: "sec", o: i })}
                className={cn(
                  "flex min-h-12 items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5 text-left text-sm transition-colors enabled:hover:border-primary/50",
                  v.myPick === i && !v.reveal && "border-primary bg-primary/10",
                  v.reveal?.target === i && "border-emerald-500 bg-emerald-500/10",
                  v.reveal?.guess === i && v.reveal.guess !== v.reveal.target && "border-rose-500 bg-rose-500/10"
                )}
              >
                {text}
                <span className="shrink-0 text-xs text-muted-foreground">
                  {v.reveal?.target === i && target}
                  {v.reveal?.target === i && v.reveal.guess === i && " · "}
                  {v.reveal?.guess === i && `${guesser} tahmini`}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
      {v.reveal ? (
        <Button className="w-full" disabled={busy} onClick={() => send({ t: "devam" })}>
          {v.no === v.total ? "Sonucu gör" : "Sonraki soru"}
        </Button>
      ) : (
        v.myPick !== null && <Status>{o} seçiyor</Status>
      )}
    </div>
  );
}

export function KekleBoard({ v, names, seat, busy, send }: BoardProps<KekleView, unknown>) {
  const [text, setText] = useState("");
  const o = names[1 - seat];
  const TAGS = { gercek: "Gerçek cevap", ben: "Sen uydurdun", o: `${o} uydurdu`, uygulama: "Uygulama uydurdu" };
  return (
    <div className="space-y-4">
      <ScoreRow items={[{ name: names[seat], value: v.score[0] }, { name: o, value: v.score[1] }]} />
      <Card className="bg-gradient-to-br from-primary/10 to-transparent">
        <CardContent className="space-y-3 p-5">
          <Head no={v.no} total={v.total} note={v.double ? "çift puan" : undefined} />
          <p className="text-center font-display text-xl font-bold leading-snug">{v.q}</p>
          {v.phase === "yaz" && v.myLie === null && (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                send({ t: "yaz", text });
                setText("");
              }}
            >
              <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={60} placeholder={`${o} inansın diye bir cevap uydur`} aria-label="Uydurma cevap" />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={busy || !text.trim()}>
                  Gönder
                </Button>
                {v.joker && (
                  <Button type="button" variant="outline" disabled={busy} onClick={() => send({ t: "joker" })}>
                    Benim yerime uydur
                  </Button>
                )}
              </div>
            </form>
          )}
          {v.phase === "yaz" && v.myLie !== null && (
            <p className="text-center text-sm text-muted-foreground">
              Uydurduğun: <b className="text-foreground">{v.myLie}</b>. {o} yazıyor.
            </p>
          )}
          {v.phase !== "yaz" && (
            <div className="grid gap-2">
              {v.options.map((x, i) => (
                <button
                  key={x.text}
                  disabled={busy || x.mine || v.myPick !== null}
                  onClick={() => send({ t: "bul", o: i })}
                  className={cn(
                    "min-h-12 rounded-xl border bg-card px-4 py-2.5 text-left text-sm enabled:hover:border-primary/50",
                    x.mine && !v.reveal && "opacity-50",
                    v.myPick === i && "border-primary bg-primary/10",
                    v.reveal?.by[i] === "gercek" && "border-emerald-500 bg-emerald-500/10"
                  )}
                >
                  <span className="block">{x.text}</span>
                  {(v.reveal || x.mine) && (
                    <span className="block text-xs text-muted-foreground">
                      {v.reveal ? TAGS[v.reveal.by[i]] : "Senin uydurduğun"}
                      {v.reveal && v.myPick === i && ` · ${names[seat]} seçti`}
                      {v.reveal?.otherPick === i && ` · ${o} seçti`}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          {v.reveal && <p className="rounded-xl bg-muted p-3 text-sm">{v.reveal.why}</p>}
        </CardContent>
      </Card>
      {v.phase === "sonuc" ? (
        <Button className="w-full" disabled={busy} onClick={() => send({ t: "devam" })}>
          {v.no === v.total ? "Sonucu gör" : "Sonraki soru"}
        </Button>
      ) : (
        <Status>{v.phase === "bul" ? (v.myPick === null ? "Gerçek cevabı bul: doğru 1, partnerini kandırmak 2 puan" : `${o} seçiyor`) : "Gerçek cevabı yazma, inandırıcı bir yalan bul"}</Status>
      )}
    </div>
  );
}

function useLeft(endsAt: number, on: boolean, onEnd: () => void) {
  const [now, setNow] = useState(() => Date.now());
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    if (!on) return;
    let fired = false;
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= endsAt && !fired) {
        fired = true;
        end.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, on]);
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export function YaziBoard(p: BoardProps<YaziView, unknown>) {
  // Her turda alanlar sıfırlanır
  return <YaziRound key={p.v.no} {...p} />;
}

function YaziRound({ v, names, seat, busy, send }: BoardProps<YaziView, unknown>) {
  const o = names[1 - seat];
  const sehir = v.mode === "sehir";
  const [cells, setCells] = useState<string[]>(() => v.cols.map(() => ""));
  const [words, setWords] = useState<string[]>([]);
  const [text, setText] = useState("");
  const submit = useCallback(
    () => send({ t: "liste", items: sehir ? cells.map((t, col) => ({ text: t, col })) : [...words, text].filter((t) => t.trim()).slice(0, 30).map((t) => ({ text: t.trim(), col: 0 })) }),
    [cells, send, sehir, text, words]
  );
  const left = useLeft(v.endsAt, v.phase === "yaz", submit);

  const item = (e: YaziView["mine"][number], k: number, mine: boolean) => (
    <button
      key={k}
      type="button"
      disabled={mine || busy}
      onClick={() => send({ t: "itiraz", k })}
      className={cn("flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm", e.no ? "border-rose-400 bg-rose-500/10 text-muted-foreground line-through" : "bg-card")}
    >
      <span>
        {sehir && <span className="block text-[11px] text-muted-foreground">{v.cols[e.col]}</span>}
        {e.text}
      </span>
      <span className="text-xs font-semibold tabular-nums">{e.pts}</span>
    </button>
  );

  return (
    <div className="space-y-4">
      <ScoreRow items={[{ name: names[seat], value: v.score[0] }, { name: v.phase === "yaz" ? "Süre" : "Tur", value: v.phase === "yaz" ? left : `${v.no}/${v.total}`, active: v.phase === "yaz" && left <= 10 }, { name: o, value: v.score[1] }]} />
      <Card>
        <CardContent className="space-y-3 p-5">
          <Head no={v.no} total={v.total} />
          <p className="text-center font-display text-2xl font-bold">{v.title}</p>
          {v.phase === "yaz" && (
            <>
              {v.otherDone && <Status strong>{o} bitirdi, acele et</Status>}
              {sehir ? (
                <div className="grid grid-cols-2 gap-2">
                  {v.cols.map((c, i) => (
                    <label key={c} className="space-y-1 text-xs text-muted-foreground">
                      {c}
                      <Input value={cells[i]} maxLength={40} placeholder={`${v.letter}...`} onChange={(e) => setCells((x) => x.map((y, k) => (k === i ? e.target.value : y)))} />
                    </label>
                  ))}
                </div>
              ) : (
                <>
                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!text.trim() || words.length >= 30) return;
                      setWords((w) => [...w, text.trim()]);
                      setText("");
                    }}
                  >
                    <Input autoFocus value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="Yaz ve ekle" aria-label="Kelime" />
                    <Button type="submit">Ekle</Button>
                  </form>
                  <div className="flex flex-wrap gap-1.5">
                    {words.map((w, i) => (
                      <button key={i} type="button" onClick={() => setWords((x) => x.filter((_, k) => k !== i))} className="rounded-full bg-muted px-3 py-1 text-sm" aria-label={`${w}, çıkar`}>
                        {w}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <Button className="w-full" variant={sehir ? "default" : "outline"} disabled={busy} onClick={submit}>
                Bitirdim
              </Button>
            </>
          )}
          {v.phase === "bekle" && (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {o} yazıyor
            </p>
          )}
          {v.phase === "oyla" && (
            <>
              <Status>{o} tarafının yazdığına itirazın varsa üstüne dokun</Status>
              <div className="grid grid-cols-2 gap-3">
                {([[names[seat], v.mine, true], [o, v.theirs, false]] as const).map(([name, list, mine]) => (
                  <div key={name} className="space-y-1.5">
                    <p className="truncate text-xs font-semibold text-muted-foreground">{name}</p>
                    {list.length ? list.map((e, k) => item(e, k, mine)) : <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">Boş</p>}
                  </div>
                ))}
              </div>
              <Button className="w-full" disabled={busy || v.iOk} onClick={() => send({ t: "tamam" })}>
                <Check className="h-4 w-4" />
                {v.iOk ? `${o} onayı bekleniyor` : "Anlaştık"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
