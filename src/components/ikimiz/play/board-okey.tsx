"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { extend, faceOf, type OkeyEvent, okeyAt, type OkeyView } from "@/lib/play/okey";
import { cn } from "@/lib/utils";
import { around } from "./boards-four";
import { ElSonu, Koltuk, MasaKumas, useFlip, useReplay, Yagmur } from "./masa";
import { OkeyTile, Status } from "./pieces";
import type { BoardProps } from "./play-table";

const wait = (e: OkeyEvent, prev?: OkeyEvent) => (!prev ? 1300 : e.k === "cek" || e.k === "al" ? 520 : e.k === "at" ? 720 : 900);

function sayOf(e: OkeyEvent | undefined, prev: OkeyEvent | undefined): string | null {
  if (!e || e.k === "at" || e.k === "cek") return null;
  // Yerden aldığı taşla da açabilir
  if (e.k === "ac" || (e.k === "al" && e.opened && !prev)) return e.opened === "cift" ? "Çift açtı" : "Elini açtı";
  return e.k === "al" ? "Taşı aldı" : e.k === "isle" ? "Taş işledi" : "Per indirdi";
}

export function OkeyBoard({ v, names, seat, busy, send }: BoardProps<OkeyView, unknown>) {
  const [sel, setSel] = useState<number | null>(null);
  const k = useReplay(v.ev, v.handNo, seat, wait);
  const m = okeyAt(v, seat, k);
  const live = k >= v.ev.length;
  const last = v.ev[k - 1];
  const opener = last && v.ev.slice(0, k - 1).find((e) => e.seat === last.seat && e.opened);
  const picked = sel !== null && v.hand.includes(sel) ? sel : null;
  const can = live && v.myTurn && !busy;
  const draw = can && !v.drawn;
  const drop = can && v.drawn;
  const round = live ? v.round : null;
  const seats = around(seat);
  const root = useFlip(
    (id) => (v.hand.some((t) => `t${t}` === id) ? '[data-yer="deste"]' : last ? `[data-yer="k${last.seat}"]` : null),
    () => null
  );
  const used = new Set(v.melds.flat());
  const loose = v.hand
    .filter((t) => !used.has(t))
    .sort((a, b) => faceOf(a, v.okey).c - faceOf(b, v.okey).c || faceOf(a, v.okey).n - faceOf(b, v.okey).n);
  const tile = (t: number) => <OkeyTile key={t} id={t} okey={v.okey} selected={picked === t} onClick={() => setSel(picked === t ? null : t)} />;
  const act = (move: unknown) => {
    send(move);
    setSel(null);
  };
  /** Bir oyuncunun attığı taşlar: son üçü üst üste */
  const pile = (s: number) => (
    <span className="yuva relative block h-[34px] w-[25px] sm:h-[41px] sm:w-[30px]">
      {m.piles[s].slice(-3).map((t, i) => (
        <span key={t} className="absolute inset-0" style={{ transform: `translate(${i * 1.5}px, ${i * -1.5}px)` }}>
          <OkeyTile id={t} okey={v.okey} small />
        </span>
      ))}
    </span>
  );
  return (
    <div ref={root} className="relative -mx-4 space-y-3 overflow-x-clip px-4 sm:mx-auto sm:max-w-3xl">
      <MasaKumas
        tone="cuha"
        className="flex min-h-[330px] flex-col gap-3 px-2.5 pb-2.5 pt-4 sm:min-h-[380px]"
        score={seats.map((s) => ({ name: names[s], value: v.score[s] - (live ? 0 : (v.round?.pts[s] ?? 0)), sub: round ? `${round.pts[s] > 0 ? "+" : ""}${round.pts[s]}` : `${m.counts[s]} taş`, active: m.turn === s && !round }))}
      >
        <div className="flex justify-between">
          {[seats[3], seats[2], seats[1]].map((s) => (
            <span key={s} className="flex items-start gap-1">
              <Koltuk seat={s} name={names[s]} active={m.turn === s && !round} ours={s < 2 === seat < 2} say={last?.seat === s ? sayOf(last, opener) : null} className="w-[62px]" />
              {s === v.from && draw && v.canTake ? (
                <button type="button" className="cagir" onClick={() => act({ t: "al" })} aria-label="Atılan taşı al">
                  {pile(s)}
                </button>
              ) : (
                pile(s)
              )}
            </span>
          ))}
        </div>
        <div className="flex flex-1 flex-wrap content-center justify-center gap-2">
          {m.table.map((x, i) => {
            const fits = drop && !!v.opened && picked !== null && v.hand.length > 1 && !!extend(x, picked, v.okey);
            return (
              <button
                key={i}
                type="button"
                disabled={!fits}
                onClick={() => act({ t: "isle", tile: picked, m: i })}
                className={cn("yuva flex p-1", fits && "cagir")}
                aria-label={`${names[x.by]} peri${fits ? ", seçili taşı işle" : ""}`}
              >
                {x.tiles.map((t, j) => (
                  <OkeyTile key={t} id={t} okey={v.okey} face={x.faces[j]} small />
                ))}
              </button>
            );
          })}
          {!m.table.length && <span className="self-center text-xs text-white/75">Henüz kimse açmadı</span>}
        </div>
        <div className="flex items-end justify-between text-center text-xs">
          <Koltuk seat={seat} name={names[seat]} active={m.turn === seat && !round} ours say={last?.seat === seat ? sayOf(last, opener) : null} className="w-[66px]" />
          <span className="flex flex-col items-center gap-1">
            <OkeyTile id={v.indicator} okey={v.okey} small />
            Gösterge
          </span>
          <button type="button" disabled={!draw} onClick={() => act({ t: "cek" })} className="flex flex-col items-center gap-1" aria-label={`Desteden çek, ${m.deck} taş var`}>
            <span className={cn("relative block h-[48px] w-[35px]", draw && "cagir")} data-yer="deste">
              {[2, 1, 0].map((i) => m.deck > i && <img key={i} src="/oyun/tas-arka.webp" alt="" className="absolute inset-0 h-full w-full drop-shadow" style={{ transform: `translateY(${(2 - i) * -3}px)` }} />)}
            </span>
            {m.deck} taş
          </button>
          <button type="button" disabled={!drop || picked === null} onClick={() => act({ t: "at", tile: picked })} className="flex flex-col items-center gap-1" aria-label="Seçili taşı buraya at">
            <span className={cn(drop && picked !== null && "cagir")}>{pile(seat)}</span>
            Attığın
          </button>
        </div>
        {round && (
          <>
            <ElSonu title={`${round.finisher !== null ? `${names[round.finisher]}: ` : ""}${round.how}`}>
              <ul className="space-y-1 text-sm">
                {seats.map((s) => (
                  <li key={s} className={cn("flex justify-between rounded-lg px-3 py-1", s === round.finisher && "bg-primary/10 font-semibold")}>
                    <span className="truncate">{names[s]}</span>
                    <span className="tabular-nums">{round.pts[s] > 0 ? `+${round.pts[s]}` : round.pts[s]}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">
                En düşük puan kazanır. {v.handNo}/{v.handCount}. el
              </p>
              {!busy && <Button onClick={() => send({ t: "devam" })}>Yeni el</Button>}
            </ElSonu>
            {round.finisher === seat && <Yagmur />}
          </>
        )}
      </MasaKumas>
      <div className="flex min-h-[72px] flex-col items-center justify-center gap-2">
        {!round && (
          <Status strong={can}>
            {!can ? (m.turn === seat ? "" : `${names[m.turn]} oynuyor`) : draw ? "Taş çek" : picked === null ? "Atmak için bir taş seç" : v.opened ? "Taşı at ya da parlayan bir pere işle" : "Seçili taşı at"}
          </Status>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {draw && (
            <>
              <Button onClick={() => act({ t: "cek" })}>Desteden çek</Button>
              {v.canTake && (
                <Button variant="outline" onClick={() => act({ t: "al" })}>
                  Atılan taşı al
                </Button>
              )}
            </>
          )}
          {drop && (
            <>
              <Button disabled={picked === null} onClick={() => act({ t: "at", tile: picked })}>
                Taşı at
              </Button>
              {!v.opened && v.points >= 101 && (
                <Button variant="outline" onClick={() => act({ t: "ac", cift: false })}>
                  Elini aç ({v.points})
                </Button>
              )}
              {!v.opened && v.pairs >= 5 && (
                <Button variant="outline" onClick={() => act({ t: "ac", cift: true })}>
                  Çift aç ({v.pairs})
                </Button>
              )}
              {v.opened && (v.opened === "cift" ? v.pairs > 0 : v.melds.length > 0) && (
                <Button variant="outline" onClick={() => act({ t: "indir" })}>
                  Perleri indir
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      <div className="istaka">
        <div className="istaka-sira">
          {v.melds.map((x) => (
            <span key={x.join()}>{x.map(tile)}</span>
          ))}
          {loose.map((t) => (
            <span key={t} className="-mr-[9px]">
              {tile(t)}
            </span>
          ))}
        </div>
        <div className="istaka-dudak" />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Perlerin toplamı {v.points}, çift sayın {v.pairs}. Açmak için 101 puan ya da 5 çift gerekir.
      </p>
    </div>
  );
}
