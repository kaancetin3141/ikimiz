"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { type BatakEvent, type BatakView, batakAt } from "@/lib/play/ihale";
import { SUITS } from "@/lib/play/kart";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { around } from "./boards-four";
import { ElSonu, Koltuk, KozResmi, MasaKumas, SuitPick, useFlip, useReplay, Yagmur } from "./masa";
import { CardBack, PlayingCard, Status } from "./pieces";
import type { BoardProps } from "./play-table";

const wait = (e: BatakEvent, prev?: BatakEvent) => (!prev ? 1100 : e.k === "el" ? 1000 : e.k === "koz" ? 900 : prev.k === "el" ? 550 : 680);

// Koltuk yönüne göre (ben, sağ, karşı, sol) yer ve ortadaki kartın duruşu
const SEATS = ["bottom-2.5 left-2", "right-1.5 top-[44%] -translate-y-1/2", "left-1/2 top-3.5 -translate-x-1/2", "left-1.5 top-[44%] -translate-y-1/2"];
const SPOTS = ["translate-y-[46px] rotate-2", "translate-x-[44px] rotate-[7deg]", "-translate-y-[46px] -rotate-3", "-translate-x-[44px] -rotate-[8deg]"];

function Hand({ cards, can, onPlay }: { cards: number[]; can: number[] | null; onPlay: (c: number) => void }) {
  const mobile = useIsMobile();
  const half = mobile && cards.length > 7 ? Math.ceil(cards.length / 2) : cards.length;
  return (
    <div className="flex flex-col items-center pb-3 pt-2">
      {[cards.slice(0, half), cards.slice(half)].map(
        (row, i) =>
          row.length > 0 && (
            <div key={i} className={cn("flex justify-center pl-5 sm:pl-7", i && "-mt-6")}>
              {row.map((c, k) => {
                const d = k - (row.length - 1) / 2;
                return (
                  <span key={c} data-flip={`k${c}`} className="relative -ml-5 sm:-ml-7">
                    <span className="block" style={{ transform: `translateY(${d * d * (mobile ? 0.9 : 0.7)}px) rotate(${d * (mobile ? 2.4 : 1.8)}deg)` }}>
                      <PlayingCard
                        c={c}
                        className={cn("h-[92px] w-[65px] sm:h-[122px] sm:w-[86px]", can?.includes(c) && "-translate-y-1.5")}
                        dim={can !== null && !can.includes(c)}
                        onClick={can?.includes(c) ? () => onPlay(c) : undefined}
                      />
                    </span>
                  </span>
                );
              })}
            </div>
          )
      )}
    </div>
  );
}

export function BatakBoard({ v, names, seat, busy, send }: BoardProps<BatakView, unknown>) {
  const k = useReplay(v.ev, v.handNo, seat, wait);
  const m = batakAt(v, seat, k);
  const live = k >= v.ev.length;
  const last = v.ev[k - 1];
  const mine = live && v.myTurn;
  const seats = around(seat);
  const root = useFlip(
    (id) => {
      const by = m.trick.find((t) => `k${t.c}` === id)?.seat;
      return by !== undefined ? `[data-yer="k${by}"]` : k === 0 ? '[data-yer="orta"]' : null;
    },
    () => (last?.k === "el" ? `[data-yer="k${last.by}"]` : null)
  );
  const say = (s: number) => {
    if (m.trump === null && m.bids[s] !== null) return m.bids[s] ? `${m.bids[s]}` : "Pas";
    if (last?.k === "el" && last.by === s) return "Eli aldı";
    return last?.k === "koz" && last.seat === s ? `Koz ${SUITS[last.suit]}` : null;
  };
  const ours = m.high && seats.indexOf(m.high.seat) % 2 === 0;
  const target = (team: boolean) => (m.trump !== null && m.high && ours === team ? `${m.taken[team ? 0 : 1]} / ${m.high.n} el` : `${m.taken[team ? 0 : 1]} el`);
  const summary = live ? v.summary : null;
  // Son kart oynanana kadar puan eski kalır, sonuç önceden belli olmasın
  const score = (team: boolean) => {
    const x = live ? null : v.summary;
    return v.score[team ? 0 : 1] - (!x ? 0 : x.ours !== team ? 13 - x.tricks : x.made ? x.tricks : -x.bid);
  };
  return (
    <div ref={root} className="relative -mx-4 space-y-3 overflow-x-clip px-4 sm:mx-auto sm:max-w-3xl">
      <MasaKumas
        tone="kadife"
        className="h-[322px] sm:h-[380px]"
        score={[
          { name: "Siz", value: score(true), sub: target(true) },
          { name: "El", value: `${v.handNo}/${v.handCount}` },
          { name: "Rakipler", value: score(false), sub: target(false) },
        ]}
      >
        {seats.map((s, i) => (
          <Koltuk key={s} seat={s} name={names[s]} active={m.turn === s && !v.summary} ours={i % 2 === 0} say={say(s)} className={cn("absolute", SEATS[i])} />
        ))}
        <span data-yer="orta" className="absolute left-1/2 top-[56%] h-px w-px" />
        {seats.map((s, i) => {
          const t = m.trick.find((x) => x.seat === s);
          return (
            t && (
              <span key={t.c} className={cn("absolute left-1/2 top-[56%] -ml-[29px] -mt-[41px] sm:-ml-[35px] sm:-mt-[50px]", SPOTS[i])} style={{ zIndex: m.trick.indexOf(t) + 1 }}>
                <span data-flip={`k${t.c}`} className="relative block">
                  <span className={cn("kart-don", s !== seat && "kart-ac")}>
                    <PlayingCard c={t.c} className="h-[82px] w-[58px] sm:h-[100px] sm:w-[70px]" />
                    <CardBack className="h-full w-full" />
                  </span>
                </span>
              </span>
            )
          );
        })}
        {m.trump !== null && (
          <span className="masa-pat absolute right-3 top-3 flex flex-col items-center text-xs" aria-label={`Koz ${SUITS[m.trump]}`}>
            <span className="yuva flex h-12 w-12 items-center justify-center rounded-full!">
              <KozResmi s={m.trump} className="h-9 w-9 drop-shadow-md" />
            </span>
            Koz
          </span>
        )}
        {summary && (
          <>
            <ElSonu title={`${summary.ours ? "Siz" : "Rakipler"} ${summary.bid} dedi, ${summary.tricks} el aldı: ${summary.made ? "tuttu" : "battı"}`}>
              {!busy && <Button onClick={() => send({ t: "devam" })}>Yeni el</Button>}
            </ElSonu>
            {summary.ours === summary.made && <Yagmur />}
          </>
        )}
      </MasaKumas>
      <div className="flex min-h-[104px] flex-col items-center justify-center gap-2 sm:min-h-20">
        {mine && v.phase === "ihale" ? (
          <>
            <Status strong>Ortağınla birlikte kaç el alırsınız?</Status>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" className="h-11 rounded-full px-5" disabled={busy} onClick={() => send({ t: "ihale", n: 0 })}>
                Pas
              </Button>
              {range(14)
                .slice(v.minBid)
                .map((n) => (
                  <Button key={n} disabled={busy} className="h-11 w-11 rounded-full text-base font-bold" onClick={() => send({ t: "ihale", n })}>
                    {n}
                  </Button>
                ))}
            </div>
          </>
        ) : mine && v.phase === "koz" ? (
          <>
            <Status strong>İhale sende, kozu seç</Status>
            <SuitPick busy={busy} onPick={(suit) => send({ t: "koz", suit })} />
          </>
        ) : (
          !summary && <Status strong={mine}>{mine ? "Kartını oyna" : m.turn === seat ? "" : `${names[m.turn]} ${m.trump === null ? "düşünüyor" : "oynuyor"}`}</Status>
        )}
      </div>
      <Hand cards={v.hand} can={v.phase === "oyun" && mine && !busy ? v.playable : null} onPlay={(c) => send({ t: "kart", c })} />
    </div>
  );
}
