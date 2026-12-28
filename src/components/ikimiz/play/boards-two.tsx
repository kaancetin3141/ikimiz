"use client";

// İki kişilik masa oyunlarının tahtaları

import { useEffect, useRef, useState } from "react";
import { Snowflake, Shuffle } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DominoView } from "@/lib/play/domino";
import { type GemiView, N, randomFleet } from "@/lib/play/gemi";
import type { MuzayedeView } from "@/lib/play/muzayede";
import type { PistiView } from "@/lib/play/pisti";
import { type SekerView, W } from "@/lib/play/seker";
import type { TavlaView } from "@/lib/play/tavla";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { CardBack, Die, DominoTile, PlayingCard, ScoreRow, Status } from "./pieces";
import type { BoardProps } from "./play-table";

const other = (seat: number) => 1 - seat;

// ---------- Amiral Battı ----------

function Sea({ cell, onPick, label, small }: { cell: (c: number) => string; onPick?: (c: number) => void; label: string; small?: boolean }) {
  return (
    <div className={cn("mx-auto grid w-full gap-[2px] rounded-xl bg-sky-900/80 p-1.5", small ? "max-w-48" : "max-w-96")} style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }} role="grid" aria-label={label}>
      {range(N * N).map((c) => {
        const cls = cn("aspect-square rounded-[3px]", cell(c));
        const name = `${"ABCDEFGHIJ"[c % N]}${Math.floor(c / N) + 1}`;
        return onPick ? <button key={c} type="button" className={cn(cls, "hover:brightness-125")} onClick={() => onPick(c)} aria-label={name} /> : <span key={c} className={cls} />;
      })}
    </div>
  );
}

export function GemiBoard({ v, names, seat, busy, over, send }: BoardProps<GemiView, unknown>) {
  const [fleet, setFleet] = useState(() => randomFleet(Math.random));
  if (v.placing) {
    const cells = new Set(fleet.flat());
    return (
      <div className="space-y-4">
        <Status strong>Filonu diz</Status>
        <Sea label="Senin denizin" cell={(c) => (cells.has(c) ? "bg-slate-200" : "bg-sky-600")} />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => setFleet(randomFleet(Math.random))}>
            <Shuffle className="h-4 w-4" />
            Karıştır
          </Button>
          <Button className="flex-1" disabled={busy} onClick={() => send({ t: "diz", ships: fleet })}>
            Hazırım
          </Button>
        </div>
      </div>
    );
  }
  const sunk = new Set(v.theirs.sunk.flat());
  const mine = new Set(v.mine.ships.flat());
  const foe = (c: number) =>
    sunk.has(c) ? "bg-rose-800" : v.theirs.hits.includes(c) ? "bg-rose-500" : v.theirs.misses.includes(c) ? "bg-sky-200" : "bg-sky-600";
  const own = (c: number) => (v.mine.shots.includes(c) ? (mine.has(c) ? "bg-rose-500" : "bg-sky-200") : mine.has(c) ? "bg-slate-200" : "bg-sky-600");
  return (
    <div className="space-y-4">
      <Status strong={v.myTurn && !over}>
        {over ? "Oyun bitti" : v.waitingOther ? `${names[other(seat)]} filosunu diziyor` : v.myTurn ? "Ateş sırası sende" : `${names[other(seat)]} nişan alıyor`}
      </Status>
      <Sea label={`${names[other(seat)]} denizi`} cell={foe} onPick={v.myTurn && !busy ? (c) => send({ t: "ates", c }) : undefined} />
      <p className="text-center text-xs text-muted-foreground">
        Kalan gemiler: {v.theirs.left.length ? v.theirs.left.join(", ") : "yok"} · Kırmızı isabet, açık mavi karavana
      </p>
      <div>
        <p className="mb-1.5 text-center text-xs font-semibold text-muted-foreground">Senin denizin</p>
        <Sea small label="Senin denizin" cell={own} />
      </div>
    </div>
  );
}

// ---------- Tavla ----------

export function TavlaBoard({ v, names, seat, busy, over, send }: BoardProps<TavlaView, unknown>) {
  const [from, setFrom] = useState<number | null>(null);
  const can = v.myTurn && !busy;
  const starts = new Set(v.legal.map((l) => l.from));
  const sel = from !== null && starts.has(from) ? from : starts.size === 1 && starts.has(24) ? 24 : null;
  const targets = new Map(v.legal.filter((l) => l.from === sel).map((l) => [Math.max(-1, l.from - l.die), l.die]));

  function tap(p: number) {
    if (!can) return;
    const die = targets.get(p);
    if (die !== undefined && sel !== null) {
      send({ t: "oyna", from: sel, die });
      setFrom(null);
    } else setFrom(starts.has(p) ? p : null);
  }

  // Üst sıra 12-23, alt sıra 11-0: oyuncu sağ alttan toplar
  const point = (p: number, top: boolean) => {
    const mine = v.mine[p];
    const theirs = v.theirs[23 - p];
    const n = mine || theirs;
    return (
      <button
        key={p}
        type="button"
        onClick={() => tap(p)}
        aria-label={`${p + 1}. hane, ${n ? `${n} ${mine ? "senin" : "rakip"} taş` : "boş"}`}
        className={cn("relative flex h-32 flex-1 items-center", top ? "flex-col" : "flex-col-reverse", p === 5 || p === 18 ? "" : "")}
      >
        <svg viewBox="0 0 20 100" preserveAspectRatio="none" className={cn("absolute inset-x-0 h-28", top ? "top-0" : "bottom-0 rotate-180")} aria-hidden="true">
          <path d="M1 0h18L10 98Z" fill={p % 2 ? "#e11d48" : "#c98a5b"} opacity={0.75} />
        </svg>
        {targets.has(p) && <span className={cn("absolute z-10 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-white", top ? "bottom-1" : "top-1")} />}
        {range(Math.min(n, 5)).map((i) => (
          <span
            key={i}
            className={cn(
              "z-[1] -my-[1px] flex aspect-square w-full max-w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow",
              mine ? "border-amber-600 bg-amber-300 text-amber-900" : "border-black bg-[#2f2547] text-white",
              sel === p && mine && "ring-2 ring-emerald-400"
            )}
          >
            {i === 0 && n > 5 ? n : ""}
          </span>
        ))}
        {can && starts.has(p) && sel === null && <span className={cn("absolute z-10 h-1.5 w-4 rounded-full bg-emerald-400", top ? "top-0" : "bottom-0")} />}
      </button>
    );
  };
  const bar = (n: number, mine: boolean) =>
    n > 0 && (
      <button
        type="button"
        onClick={() => mine && tap(24)}
        className={cn("flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold", mine ? "border-amber-600 bg-amber-300 text-amber-900" : "border-black bg-[#2f2547] text-white", mine && sel === 24 && "ring-2 ring-emerald-400")}
        aria-label={`${n} kırık ${mine ? "taşın" : "rakip taşı"}`}
      >
        {n}
      </button>
    );
  const half = (a: number[], top: boolean) => <div className="flex flex-1">{a.map((p) => point(p, top))}</div>;

  return (
    <div className="space-y-3">
      <ScoreRow
        items={[
          { name: names[seat], value: `${v.off[0]}/15`, sub: "toplanan", active: v.myTurn },
          { name: names[other(seat)], value: `${v.off[1]}/15`, sub: "toplanan", active: !v.myTurn },
        ]}
      />
      <div className="rounded-2xl bg-[#7c4a2d] p-2">
        <div className="space-y-2 rounded-lg bg-[#fff1e6] p-1">
          <div className="flex gap-2">
            {half([12, 13, 14, 15, 16, 17], true)}
            <div className="w-1 rounded bg-[#7c4a2d]" />
            {half([18, 19, 20, 21, 22, 23], true)}
          </div>
          <div className="flex min-h-8 items-center justify-center gap-3">
            {bar(v.mine[24], true)}
            {bar(v.theirs[24], false)}
            {targets.has(-1) && (
              <Button size="sm" className="h-8" onClick={() => tap(-1)}>
                Taşı topla
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {half([11, 10, 9, 8, 7, 6], false)}
            <div className="w-1 rounded bg-[#7c4a2d]" />
            {half([5, 4, 3, 2, 1, 0], false)}
          </div>
        </div>
      </div>
      <div className="flex min-h-11 items-center justify-center gap-3">
        {v.dice.length ? v.dice.map((d, i) => <Die key={i} n={d} />) : v.rolled.map((d, i) => <Die key={i} n={d} used />)}
        {can && !v.dice.length && <Button onClick={() => send({ t: "zar" })}>Zar at</Button>}
      </div>
      <Status strong={v.myTurn && !over}>
        {v.log ? `${v.log}. ` : ""}
        {over ? "" : !v.myTurn ? `${names[other(seat)]} oynuyor` : v.dice.length ? "Taşını seç, sonra yeşil noktaya dokun" : "Sıra sende"}
      </Status>
    </div>
  );
}

// ---------- Pişti ----------

export function PistiBoard({ v, names, seat, busy, over, send }: BoardProps<PistiView, unknown>) {
  const o = names[other(seat)];
  return (
    <div className="space-y-4">
      <ScoreRow
        items={[
          { name: names[seat], value: v.won[0], sub: `${v.pistis[0]} pişti`, active: v.myTurn },
          { name: "Deste", value: v.stock },
          { name: o, value: v.won[1], sub: `${v.pistis[1]} pişti`, active: !v.myTurn },
        ]}
      />
      <div className="space-y-5 rounded-2xl bg-emerald-800 p-4">
        <div className="flex justify-center gap-1.5">
          {range(v.otherCount).map((i) => (
            <CardBack key={i} className="h-14 w-10" />
          ))}
        </div>
        <div className="flex min-h-24 items-center justify-center">
          {v.top === null ? (
            <span className="rounded-xl border-2 border-dashed border-white/40 px-6 py-8 text-xs text-white/70">Yer boş</span>
          ) : (
            <span className="relative">
              {v.pileCount > 1 && <CardBack className="absolute -left-2 -top-1 -rotate-6" />}
              <PlayingCard c={v.top} className="relative scale-110" />
              <span className="absolute -right-6 -top-2 rounded-full bg-white px-1.5 text-xs font-bold text-emerald-900">{v.pileCount}</span>
            </span>
          )}
        </div>
        <div className="flex justify-center gap-2">
          {v.hand.map((c) => (
            <PlayingCard key={c} c={c} dim={!v.myTurn} onClick={v.myTurn && !busy ? () => send({ c }) : undefined} />
          ))}
        </div>
      </div>
      <Status strong={v.myTurn && !over}>
        {v.event?.kind === "pisti" ? (v.event.mine ? "Pişti yaptın! " : `${o} pişti yaptı! `) : v.event?.kind === "al" ? (v.event.mine ? "Yeri aldın. " : `${o} yeri aldı. `) : ""}
        {over ? "Oyun bitti" : v.myTurn ? "Bir kart at" : `${o} düşünüyor`}
      </Status>
    </div>
  );
}

// ---------- Domino ----------

export function DominoBoard({ v, names, seat, busy, send }: BoardProps<DominoView, unknown>) {
  const [pickI, setPickI] = useState<number | null>(null);
  const o = names[other(seat)];
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    line.current?.scrollIntoView({ block: "nearest" });
  }, [v.line.length]);
  const can = v.myTurn && !busy;
  const choose = (i: number) => {
    const p = v.playable.find((x) => x.i === i);
    if (!p) return;
    if (p.ends.length === 1) send({ t: "koy", i, end: p.ends[0] });
    else setPickI(i);
  };
  const both = pickI !== null && v.playable.find((x) => x.i === pickI)?.ends.length === 2;
  return (
    <div className="space-y-4">
      <ScoreRow
        items={[
          { name: names[seat], value: v.score[0], sub: `${v.hand.length} taş`, active: v.myTurn },
          { name: "Hedef", value: v.target, sub: `${v.stock} taş yerde` },
          { name: o, value: v.score[1], sub: `${v.otherCount} taş`, active: !v.myTurn && !v.round },
        ]}
      />
      <div ref={line} className="flex min-h-28 flex-wrap content-center items-center justify-center gap-1 rounded-2xl bg-emerald-800 p-3">
        {v.line.length ? v.line.map((t, i) => <DominoTile key={i} t={t} />) : <span className="text-sm text-white/70">İlk taşı koy</span>}
      </div>
      {v.round ? (
        <Card>
          <CardContent className="space-y-3 p-4 text-center">
            <p className="font-semibold">
              {v.round.mine === null ? "Bu el berabere" : `Eli ${v.round.mine ? names[seat] : o} aldı: ${v.round.points} puan`}
              {v.round.blocked && " (oyun kilitlendi)"}
            </p>
            {!busy && <Button onClick={() => send({ t: "devam" })}>Yeni el</Button>}
          </CardContent>
        </Card>
      ) : (
        <>
          <Status strong={v.myTurn}>{v.log ?? (!v.myTurn ? `${o} oynuyor` : v.playable.length ? "Taşını seç" : "Uyan taşın yok, yerden çek")}</Status>
          {both && can && (
            <div className="flex justify-center gap-2">
              {(["sol", "sag"] as const).map((end) => (
                <Button
                  key={end}
                  variant="outline"
                  onClick={() => {
                    send({ t: "koy", i: pickI, end });
                    setPickI(null);
                  }}
                >
                  {end === "sol" ? "Sol uca" : "Sağ uca"}
                </Button>
              ))}
            </div>
          )}
          {can && !v.playable.length && (
            <Button className="mx-auto flex" onClick={() => send({ t: "cek" })}>
              Taş çek
            </Button>
          )}
        </>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {v.hand.map((t, i) => {
          const ok = v.playable.some((p) => p.i === i);
          return <DominoTile key={`${t[0]}-${t[1]}`} t={t} vertical onClick={can && ok ? () => choose(i) : undefined} className={cn(v.myTurn && !ok && "opacity-40", pickI === i && "ring-2 ring-rose-500")} />;
        })}
      </div>
    </div>
  );
}

// ---------- Şeker Düellosu ----------

const CANDY = ["kalp", "yildiz", "damla", "filiz", "seker", "kurabiye"] as const;
const CANDY_SVG: Record<(typeof CANDY)[number], React.ReactNode> = {
  kalp: <path d="M24 42C17 36 5 28 5 18 5 11 10 7 15 7c4 0 7 2 9 5 2-3 5-5 9-5 5 0 10 4 10 11 0 10-12 18-19 24Z" fill="#f43f5e" />,
  yildiz: <path d="M24 4l6 13 14 2-10 9 3 14-13-7-13 7 3-14L4 19l14-2Z" fill="#fbbf24" />,
  damla: <path d="M24 4C14 17 9 24 9 30a15 15 0 0 0 30 0C39 24 34 17 24 4Z" fill="#3b82c4" />,
  filiz: <rect x="7" y="7" width="34" height="34" rx="10" fill="#34a27b" />,
  seker: <path d="M24 4 42 14v20L24 44 6 34V14Z" fill="#7c5cc4" />,
  kurabiye: <circle cx="24" cy="24" r="19" fill="#fb923c" />,
};

export function SekerBoard({ v, names, seat, busy, send }: BoardProps<SekerView, unknown>) {
  const [sel, setSel] = useState<number | null>(null);
  const [spoon, setSpoon] = useState(false);
  const [frame, setFrame] = useState<number[] | null>(null);
  const played = useRef(v.frameId);
  // Son hamlenin kareleri sırayla gösterilir
  useEffect(() => {
    if (played.current === v.frameId) return;
    played.current = v.frameId;
    const frames = v.frames;
    let i = 0;
    const id = setInterval(() => {
      if (i >= frames.length) {
        clearInterval(id);
        setFrame(null);
      } else setFrame(frames[i++]);
    }, 220);
    return () => {
      clearInterval(id);
      setFrame(null);
    };
    // Kareler hamle numarasıyla birlikte değişir; her sorguda yeniden oynatılmaz
     
  }, [v.frameId]);
  const b = frame ?? v.b;
  const can = v.myTurn && !busy && !frame;
  const near = (x: number, y: number) => (Math.abs(x - y) === 1 && Math.floor(x / W) === Math.floor(y / W)) || Math.abs(x - y) === W;
  function tap(c: number) {
    if (!can) return;
    if (spoon) {
      send({ t: "kasik", a: c });
      setSpoon(false);
    } else if (sel !== null && near(sel, c)) {
      send({ t: "degis", a: sel, b: c });
      setSel(null);
    } else setSel(sel === c ? null : c);
  }
  const ready = v.energy[0] >= v.cost;
  return (
    <div className="space-y-4">
      <ScoreRow
        items={[
          { name: names[seat], value: v.score[0], sub: `${v.turnsLeft[0]} tur kaldı`, active: v.myTurn },
          { name: names[other(seat)], value: v.score[1], sub: `${v.turnsLeft[1]} tur kaldı`, active: !v.myTurn },
        ]}
      />
      <div className="mx-auto grid max-w-96 gap-1 rounded-2xl bg-rose-100 p-2 dark:bg-rose-950/50" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
        {b.map((k, c) => (
          <button
            key={c}
            type="button"
            onClick={() => tap(c)}
            aria-label={k >= 0 ? `${CANDY[k]} ${Math.floor(c / W) + 1}. satır ${(c % W) + 1}. sütun` : "boş"}
            className={cn("aspect-square rounded-lg bg-white/70 p-1 dark:bg-white/10", sel === c && "ring-2 ring-rose-600", spoon && "hover:bg-amber-200")}
          >
            {k >= 0 && (
              <svg viewBox="0 0 48 48" className="h-full w-full">
                {CANDY_SVG[CANDY[k]]}
                <ellipse cx="17" cy="16" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-30 17 16)" />
              </svg>
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        <Button variant={spoon ? "default" : "outline"} size="sm" disabled={!can || !ready} onClick={() => setSpoon(!spoon)}>
          <Art name="patlama" />
          3x3 patlat
        </Button>
        <Button variant="outline" size="sm" disabled={!can || !ready} onClick={() => send({ t: "dondur" })}>
          <Snowflake className="h-4 w-4" />
          Rakibi dondur
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums">
          Enerji {v.energy[0]}/{v.cost}
        </span>
      </div>
      <Status strong={v.myTurn}>
        {v.log ? `${v.log}. ` : ""}
        {v.myTurn ? (spoon ? "Patlatılacak yeri seç" : `Yan yana iki şekeri değiştir. ${v.left} hamlen var`) : `${names[other(seat)]} oynuyor`}
      </Status>
    </div>
  );
}

// ---------- Açık Artırma ----------

export function MuzayedeBoard({ v, names, seat, busy, send }: BoardProps<MuzayedeView, unknown>) {
  const o = names[other(seat)];
  const bag = (title: string, items: MuzayedeView["mine"]) => (
    <Card>
      <CardContent className="space-y-1.5 p-3">
        <p className="text-xs font-semibold text-muted-foreground">{title}</p>
        {range(v.slots).map((i) => {
          const x = items[i];
          // Değer 1-10 arası; ortalama 4 liralık maddeye göre ucuz ya da pahalı
          const tag = x?.value === undefined ? null : x.paid > x.value * 0.9 ? "pahalı" : x.paid < x.value * 0.4 ? "kelepir" : null;
          return (
            <p key={i} className={cn("flex min-h-7 items-center justify-between gap-2 rounded-lg px-2 text-sm", x ? "bg-muted" : "border border-dashed text-muted-foreground/50")}>
              <span className="truncate">{x?.name ?? "Boş"}</span>
              {x && (
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {x.paid} lira{x.value !== undefined && ` · değer ${x.value}`}
                  {tag && <b className={tag === "kelepir" ? "ml-1 text-emerald-600" : "ml-1 text-rose-600"}>{tag}</b>}
                </span>
              )}
            </p>
          );
        })}
      </CardContent>
    </Card>
  );
  return (
    <div className="space-y-4">
      <ScoreRow
        items={[
          { name: names[seat], value: `${v.money[0]} lira`, active: v.myTurn },
          { name: o, value: `${v.money[1]} lira`, active: !v.myTurn && v.lot !== null },
        ]}
      />
      {v.lot && (
        <Card className="border-primary/40">
          <CardContent className="space-y-3 p-5 text-center">
            <p className="text-xs text-muted-foreground">
              {v.title} · {v.lotNo}/{v.lotCount}
            </p>
            <p className="font-display text-2xl font-bold">{v.lot}</p>
            <p className="text-sm">{v.bid ? `Son teklif ${v.bid.amount} lira, ${v.bid.mine ? "senin" : o}` : "Henüz teklif yok"}</p>
            {v.myTurn ? (
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3].map((by) => (
                  <Button key={by} disabled={busy || v.maxRaise < by} onClick={() => send({ t: "artir", by })}>
                    +{by}
                  </Button>
                ))}
                <Button variant="outline" disabled={busy} onClick={() => send({ t: "pas" })}>
                  Pas
                </Button>
              </div>
            ) : (
              <Status>{o} düşünüyor</Status>
            )}
          </CardContent>
        </Card>
      )}
      {v.log && <Status>{v.log}</Status>}
      <div className="grid gap-3 sm:grid-cols-2">
        {bag(names[seat], v.mine)}
        {bag(o, v.theirs)}
      </div>
    </div>
  );
}

