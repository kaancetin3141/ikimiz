"use client";

import { type ReactNode, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bestPairs, extend, faceOf, type OkeyEvent, okeyAt, type OkeyView } from "@/lib/play/okey";
import { cn } from "@/lib/utils";
import { around } from "./boards-four";
import { ElSonu, Koltuk, useFlip, useReplay, Yagmur } from "./masa";
import { OkeyTile } from "./pieces";
import type { BoardProps } from "./play-table";

const wait = (e: OkeyEvent, prev?: OkeyEvent) => (!prev ? 1300 : e.k === "cek" || e.k === "al" ? 520 : e.k === "at" ? 720 : 900);

function sayOf(e: OkeyEvent | undefined, prev: OkeyEvent | undefined): string | null {
  if (!e || e.k === "at" || e.k === "cek") return null;
  // Yerden aldığı taşla da açabilir
  if (e.k === "ac" || (e.k === "al" && e.opened && !prev)) return e.opened === "cift" ? "Çift açtı" : "Elini açtı";
  return e.k === "al" ? "Taşı aldı" : e.k === "isle" ? "Taş işledi" : "Per indirdi";
}

const PHONE = "(max-width: 767px), (max-height: 500px)";
const usePhone = () =>
  useSyncExternalStore(
    (f) => {
      const q = matchMedia(PHONE);
      q.addEventListener("change", f);
      return () => q.removeEventListener("change", f);
    },
    () => matchMedia(PHONE).matches,
    () => false
  );

/** Telefonda masa bütün ekranı kaplar; ekran dikse yan çevrilir. Bilgisayarda sayfanın içinde durur. */
function Ekran({ phone, onExit, children }: { phone: boolean; onExit: () => void; children: ReactNode }) {
  if (!phone) return <div className="aspect-video overflow-hidden rounded-3xl shadow-xl">{children}</div>;
  return createPortal(
    <div className="okey-tam" role="dialog" aria-label="101 Okey masası">
      <div className="okey-cevir">
        {children}
        <button type="button" onClick={onExit} className="okey-cik" aria-label="Masadan çık">
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>,
    document.body
  );
}

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
// Koltuk yönüne göre (ben, sağ, karşı, sol): attığı taş kendi sağındaki köşeye düşer
const SIDES = ["alt", "sag", "ust", "sol"];

export function OkeyBoard({ v, names, seat, busy, over, send }: BoardProps<OkeyView, unknown>) {
  const phone = usePhone();
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState<number | null>(null);
  const [sort, setSort] = useState<"seri" | "cift">("seri");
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
  const groups = sort === "seri" ? v.melds : bestPairs(v.hand, v.okey).map((x) => x.tiles);
  const used = new Set(groups.flat());
  const loose = v.hand
    .filter((t) => !used.has(t))
    .sort((a, b) => faceOf(a, v.okey).c - faceOf(b, v.okey).c || faceOf(a, v.okey).n - faceOf(b, v.okey).n);
  const tile = (t: number) => <OkeyTile key={t} id={t} okey={v.okey} selected={picked === t} onClick={() => setSel(picked === t ? null : t)} />;
  const act = (move: unknown) => {
    send(move);
    setSel(null);
  };
  const melds = (cift: boolean) =>
    m.table.map((x, i) => {
      if ((x.kind === "cift") !== cift) return null;
      const fits = drop && !!v.opened && picked !== null && v.hand.length > 1 && !!extend(x, picked, v.okey);
      return (
        <button key={i} type="button" disabled={!fits} onClick={() => act({ t: "isle", tile: picked, m: i })} className={cn("flex", fits && "cagir")} aria-label={`${names[x.by]} peri${fits ? ", seçili taşı işle" : ""}`}>
          {x.tiles.map((t, j) => (
            <OkeyTile key={t} id={t} okey={v.okey} face={x.faces[j]} small />
          ))}
        </button>
      );
    });
  // Çok per açılınca taşlar küçülür, ızgaradan taşmaz
  const area = (cift: boolean) => m.table.filter((x) => (x.kind === "cift") === cift).reduce((n, x) => n + x.tiles.length + 1, 0);
  const shrink = (cift: boolean) => ({ "--k": Math.min(1, cift ? 20 / (area(true) || 1) : Math.sqrt(54 / (area(false) || 1))) }) as React.CSSProperties;

  if (phone && (over || !open))
    return (
      <div className="space-y-3 text-center">
        <ul className="space-y-1 text-sm">
          {seats.map((s) => (
            <li key={s} className="flex justify-between rounded-lg border bg-card px-4 py-2">
              <span className="truncate">{names[s]}</span>
              <span className="font-bold tabular-nums">{v.score[s]}</span>
            </li>
          ))}
        </ul>
        {!over && <Button onClick={() => setOpen(true)}>Masaya dön</Button>}
      </div>
    );

  const status = round ? "" : !can ? (m.turn === seat ? "" : `${names[m.turn]} oynuyor`) : draw ? (v.canTake ? "Desteden ya da köşeden taş al" : "Desteden taş çek") : picked === null ? "Atmak için bir taş seç" : v.opened ? "Taşı at ya da parlayan pere işle" : "Seçili taşı at";
  return (
    <Ekran phone={phone} onExit={() => setOpen(false)}>
      <div ref={root} className="okey">
        {seats.map((s, i) => {
          const mine = s === seat;
          const take = s === v.from && draw && v.canTake;
          const target = mine && drop && picked !== null;
          return (
            <div key={s} className="contents">
              <div className={cn("okey-oyuncu", `okey-${SIDES[i]}`)}>
                <Koltuk seat={s} name={names[s]} active={m.turn === s && !round} ours={s < 2 === seat < 2} say={last?.seat === s ? sayOf(last, opener) : null} className="w-auto" />
                <span className="okey-puan">
                  <b>{v.score[s] - (live ? 0 : (v.round?.pts[s] ?? 0))}</b>
                  {round ? signed(round.pts[s]) : `${m.counts[s]} taş`}
                </span>
              </div>
              <button
                type="button"
                disabled={!take && !target}
                onClick={() => act(take ? { t: "al" } : { t: "at", tile: picked })}
                className={cn("okey-cep", `okey-cep-${SIDES[i]}`, (take || target) && "cagir")}
                aria-label={take ? "Atılan taşı al" : mine ? "Seçili taşı buraya at" : `${names[s]} attığı taşlar`}
              >
                {m.piles[s].slice(-3).map((t, j) => (
                  <span key={t} className="absolute" style={{ transform: `translate(${j * 1.5}px, ${j * -1.5}px)` }}>
                    <OkeyTile id={t} okey={v.okey} small />
                  </span>
                ))}
              </button>
            </div>
          );
        })}
        <div className="okey-izgara okey-seriler" style={shrink(false)}>
          <span className="okey-filigran" aria-hidden="true">
            101
          </span>
          {melds(false)}
        </div>
        <div className="okey-orta">
          <span className="okey-el">
            El {v.handNo}/{v.handCount}
          </span>
          <button type="button" disabled={!draw} onClick={() => act({ t: "cek" })} className={cn("okey-deste", draw && "cagir")} data-yer="deste" aria-label={`Desteden çek, ${m.deck} taş var`}>
            {[2, 1, 0].map((i) => m.deck > i && <img key={i} src="/oyun/tas-arka.webp" alt="" style={{ transform: `translateY(${(2 - i) * -2.5}px)` }} />)}
            <span>{m.deck}</span>
          </button>
          <span className="okey-gosterge">
            <OkeyTile id={v.indicator} okey={v.okey} small />
            Gösterge
          </span>
        </div>
        <div className="okey-izgara okey-ciftler" style={shrink(true)}>
          {melds(true)}
        </div>
        <p className="okey-durum" aria-live="polite">
          {status || `Per ${v.points}, çift ${v.pairs}`}
        </p>
        <div className="okey-dugmeler">
          {drop && picked !== null && <button type="button" onClick={() => act({ t: "at", tile: picked })}>Taşı at</button>}
          {drop && !v.opened && v.points >= 101 && <button type="button" onClick={() => act({ t: "ac", cift: false })}>Seri aç ({v.points})</button>}
          {drop && !v.opened && v.pairs >= 5 && <button type="button" onClick={() => act({ t: "ac", cift: true })}>Çift aç ({v.pairs})</button>}
          {drop && v.opened && (v.opened === "cift" ? v.pairs > 0 : v.melds.length > 0) && <button type="button" onClick={() => act({ t: "indir" })}>Perleri indir</button>}
        </div>
        <div className="istaka">
          {(["seri", "cift"] as const).map((x) => (
            <button key={x} type="button" className={cn("okey-diz", `okey-diz-${x}`)} aria-pressed={sort === x} onClick={() => setSort(x)}>
              <svg viewBox="0 0 36 22" aria-hidden="true">
                {(x === "seri" ? [1, 13, 25] : [6, 19]).map((l, i) => (
                  <g key={l}>
                    <rect x={l} y="2" width="11" height="17" rx="2" fill="#fff" />
                    <text x={l + 5.5} y="14" textAnchor="middle" fontSize="10" fontWeight="800" fill={x === "seri" ? "#e11d48" : "#2563a0"}>
                      {x === "seri" ? i + 1 : 7}
                    </text>
                  </g>
                ))}
              </svg>
              {x === "seri" ? "Seri diz" : "Çift diz"}
            </button>
          ))}
          <div className="istaka-sira">
            {groups.map((x) => (
              <span key={x.join()}>{x.map(tile)}</span>
            ))}
            {loose.map((t) => (
              <span key={t} className="istaka-tek">
                {tile(t)}
              </span>
            ))}
          </div>
          <div className="istaka-dudak" />
        </div>
        {round && (
          <>
            <ElSonu title={`${round.finisher !== null ? `${names[round.finisher]}: ` : ""}${round.how}`}>
              <ul className="text-sm">
                {seats.map((s) => (
                  <li key={s} className={cn("flex justify-between rounded-lg px-3 py-0.5", s === round.finisher && "bg-primary/10 font-semibold")}>
                    <span className="truncate">{names[s]}</span>
                    <span className="tabular-nums">{signed(round.pts[s])}</span>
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
      </div>
    </Ekran>
  );
}
