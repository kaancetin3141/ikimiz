"use client";

// Dört kişilik masalar: Eşli Batak, King ve 101 Okey. Boş iki koltuğa bot oturur.

import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { BatakView } from "@/lib/play/ihale";
import { ORDER } from "@/lib/play/ihale";
import { SUITS, type TrickCard } from "@/lib/play/kart";
import { CEZALAR, type KingView } from "@/lib/play/king";
import { faceOf, type OkeyView } from "@/lib/play/okey";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { OkeyTile, PlayingCard, ScoreRow, Status, Suit } from "./pieces";
import type { BoardProps } from "./play-table";

/** Benden başlayarak masanın sağından sırayla koltuklar */
const around = (seat: number) => range(4).map((k) => ORDER[(ORDER.indexOf(seat) + k) % 4]);

function Felt({ v, seat, names, note, children }: { v: Pick<BatakView, "trick" | "lastTrick" | "lastWinner" | "turn">; seat: number; names: string[]; note: (s: number) => string; children?: ReactNode }) {
  const [, right, top, left] = around(seat);
  const show: TrickCard[] = v.trick.length ? v.trick : v.lastTrick;
  const old = !v.trick.length;
  const card = (s: number) => {
    const c = show.find((t) => t.seat === s);
    return c ? <PlayingCard c={c.c} dim={old && s !== v.lastWinner} className="h-[66px] w-[46px]" /> : <span className="h-[66px] w-[46px] rounded-lg border border-dashed border-white/25" />;
  };
  const who = (s: number) => (
    <span className={cn("max-w-20 truncate rounded-full px-2 py-0.5 text-center text-[11px]", v.turn === s ? "bg-amber-300 font-semibold text-stone-900" : "bg-black/25 text-white")}>
      {names[s]} {note(s)}
    </span>
  );
  return (
    <div className="grid grid-cols-3 items-center justify-items-center gap-1 rounded-2xl bg-emerald-800 p-3">
      <span />
      <span className="flex flex-col items-center gap-1">{who(top)}{card(top)}</span>
      <span />
      <span className="flex flex-col items-center gap-1">{who(left)}{card(left)}</span>
      <span className="text-center text-xs text-white/85">{children}</span>
      <span className="flex flex-col items-center gap-1">{who(right)}{card(right)}</span>
      <span />
      <span className="flex flex-col items-center gap-1">{card(seat)}{who(seat)}</span>
      <span />
    </div>
  );
}

function Hand({ cards, can, onPlay }: { cards: number[]; can: number[] | null; onPlay: (c: number) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-y-1.5 pl-5">
      {cards.map((c) => (
        <PlayingCard key={c} c={c} className="-ml-5" dim={can !== null && !can.includes(c)} onClick={can?.includes(c) ? () => onPlay(c) : undefined} />
      ))}
    </div>
  );
}

const SuitPick = ({ onPick, busy }: { onPick: (s: number) => void; busy: boolean }) => (
  <div className="flex justify-center gap-2">
    {SUITS.map((name, s) => (
      <Button key={name} variant="outline" className="h-12 w-14" disabled={busy} onClick={() => onPick(s)} aria-label={name}>
        <Suit s={s} className="h-6 w-6" />
      </Button>
    ))}
  </div>
);

export function BatakBoard({ v, names, seat, busy, send }: BoardProps<BatakView, unknown>) {
  const bidText = (s: number) => (v.phase === "ihale" ? (v.bids[s] === null ? "" : v.bids[s] === 0 ? "pas" : String(v.bids[s])) : v.high?.seat === s ? `(${v.high.n})` : "");
  return (
    <div className="space-y-4">
      <ScoreRow
        items={[
          { name: "Siz", value: v.score[0], sub: `bu el ${v.taken[0]}` },
          { name: "El", value: `${v.handNo}/${v.handCount}` },
          { name: "Rakipler", value: v.score[1], sub: `bu el ${v.taken[1]}` },
        ]}
      />
      <Felt v={v} seat={seat} names={names} note={bidText}>
        {v.trump !== null && (
          <span className="inline-flex flex-col items-center rounded-lg bg-white/90 px-2 py-1 text-[11px] text-stone-700">
            Koz
            <Suit s={v.trump} className="h-5 w-5" />
          </span>
        )}
      </Felt>
      {v.summary ? (
        <Card>
          <CardContent className="space-y-3 p-4 text-center">
            <p className="font-semibold">
              {v.summary.ours ? "Siz" : "Rakipler"} {v.summary.bid} dedi, {v.summary.tricks} el aldı: {v.summary.made ? "tuttu" : "battı"}
            </p>
            {!busy && <Button onClick={() => send({ t: "devam" })}>Yeni el</Button>}
          </CardContent>
        </Card>
      ) : v.myTurn && v.phase === "ihale" ? (
        <div className="space-y-2">
          <Status strong>Ortağınla birlikte kaç el alırsınız?</Status>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" disabled={busy} onClick={() => send({ t: "ihale", n: 0 })}>
              Pas
            </Button>
            {range(14).slice(v.minBid).map((n) => (
              <Button key={n} disabled={busy} className="w-11" onClick={() => send({ t: "ihale", n })}>
                {n}
              </Button>
            ))}
          </div>
        </div>
      ) : v.myTurn && v.phase === "koz" ? (
        <div className="space-y-2">
          <Status strong>İhale sende, kozu seç</Status>
          <SuitPick busy={busy} onPick={(suit) => send({ t: "koz", suit })} />
        </div>
      ) : (
        <Status strong={v.myTurn}>{v.myTurn ? "Kartını oyna" : `${names[v.turn]} oynuyor`}</Status>
      )}
      <Hand cards={v.hand} can={v.phase === "oyun" && v.myTurn && !busy ? v.playable : null} onPlay={(c) => send({ t: "kart", c })} />
    </div>
  );
}

export function KingBoard({ v, names, seat, busy, send }: BoardProps<KingView, unknown>) {
  const game = v.game && (v.game.kind === "koz" ? { title: "Koz", desc: "Alınan her el +50" } : CEZALAR.find((c) => c.id === v.game!.kind)!);
  return (
    <div className="space-y-4">
      <ScoreRow items={around(seat).map((s) => ({ name: names[s], value: v.score[s], sub: v.round ? `${v.round[s] > 0 ? "+" : ""}${v.round[s]}` : `${v.tricks[s]} el`, active: v.turn === s && v.phase !== "ozet" }))} />
      <Felt v={v} seat={seat} names={names} note={() => ""}>
        {game ? (
          <>
            <b className="block text-sm">{game.title}</b>
            {game.desc}
            {v.game?.suit != null && <Suit s={v.game.suit} className="mx-auto mt-1 h-6 w-6 rounded bg-white p-0.5" />}
          </>
        ) : (
          `${v.handNo}/${v.handCount}. el`
        )}
      </Felt>
      {v.phase === "ozet" ? (
        !busy && (
          <Button className="mx-auto flex" onClick={() => send({ t: "devam" })}>
            Sonraki el
          </Button>
        )
      ) : v.phase === "sec" && v.myTurn ? (
        <div className="space-y-3">
          <Status strong>Bu elin oyununu sen seçiyorsun</Status>
          <div className="grid grid-cols-2 gap-2">
            {CEZALAR.filter((c) => v.choices.ceza.includes(c.id)).map((c) => (
              <button key={c.id} disabled={busy} onClick={() => send({ t: "sec", kind: c.id })} className="rounded-xl border bg-card px-3 py-2 text-left hover:border-primary/50">
                <span className="block text-sm font-semibold">{c.title}</span>
                <span className="block text-xs text-muted-foreground">{c.desc}</span>
              </button>
            ))}
          </div>
          {v.choices.koz && (
            <>
              <p className="text-center text-xs text-muted-foreground">ya da koz söyle</p>
              <SuitPick busy={busy} onPick={(suit) => send({ t: "sec", kind: "koz", suit })} />
            </>
          )}
        </div>
      ) : (
        <Status strong={v.myTurn}>{v.phase === "sec" ? `${names[v.turn]} oyun seçiyor` : v.myTurn ? "Kartını oyna" : `${names[v.turn]} oynuyor`}</Status>
      )}
      <Hand cards={v.hand} can={v.phase === "oyun" && v.myTurn && !busy ? v.playable : null} onPlay={(c) => send({ t: "kart", c })} />
    </div>
  );
}

export function OkeyBoard({ v, names, seat, busy, send }: BoardProps<OkeyView, unknown>) {
  const [sel, setSel] = useState<number | null>(null);
  const picked = sel !== null && v.hand.includes(sel) ? sel : null;
  const can = v.myTurn && !busy;
  const used = new Set(v.melds.flat());
  const loose = v.hand
    .filter((t) => !used.has(t))
    .sort((a, b) => faceOf(a, v.okey).c - faceOf(b, v.okey).c || faceOf(a, v.okey).n - faceOf(b, v.okey).n);
  const tile = (t: number) => <OkeyTile key={t} id={t} okey={v.okey} selected={picked === t} onClick={() => setSel(picked === t ? null : t)} />;
  const act = (m: unknown) => {
    send(m);
    setSel(null);
  };
  return (
    <div className="space-y-3">
      <ScoreRow
        items={around(seat).map((s) => {
          const o = v.others.find((x) => x.seat === s);
          const open = s === seat ? v.opened : o?.opened;
          return { name: names[s], value: v.score[s], sub: v.round ? `${v.round.pts[s] > 0 ? "+" : ""}${v.round.pts[s]}` : open ? (open === "cift" ? "çift açtı" : "açtı") : `${s === seat ? v.hand.length : o?.count} taş`, active: v.turn === s && !v.round };
        })}
      />
      <div className="space-y-3 rounded-2xl bg-emerald-800 p-3 text-white">
        <div className="flex items-end justify-around text-center text-[11px]">
          {around(seat).slice(1).map((s) => (
            <span key={s} className="flex flex-col items-center gap-1">
              {v.tops[s] !== null ? <OkeyTile id={v.tops[s]} okey={v.okey} small /> : <span className="h-9 w-7 rounded-md border border-dashed border-white/30" />}
              <span className="max-w-20 truncate">{names[s]}</span>
            </span>
          ))}
          <span className="flex flex-col items-center gap-1">
            <OkeyTile id={v.indicator} okey={v.okey} small />
            Gösterge
          </span>
          <span className="flex flex-col items-center gap-1">
            <span className="flex h-9 w-7 items-center justify-center rounded-md bg-[#fff8ec] text-sm font-bold text-stone-700">{v.deck}</span>
            Deste
          </span>
        </div>
        <div className="flex min-h-12 flex-wrap justify-center gap-2">
          {v.table.map((m, i) => (
            <button
              key={i}
              type="button"
              disabled={!can || !v.drawn || !v.opened || picked === null || m.kind === "cift"}
              onClick={() => picked !== null && act({ t: "isle", tile: picked, m: i })}
              className="flex rounded-lg bg-black/20 p-1 enabled:ring-2 enabled:ring-amber-300"
              aria-label={`${names[m.by]} peri, seçili taşı işle`}
            >
              {m.tiles.map((t, k) => (
                <OkeyTile key={t} id={t} okey={v.okey} face={m.faces[k]} small />
              ))}
            </button>
          ))}
          {!v.table.length && <span className="self-center text-xs text-white/70">Henüz kimse açmadı</span>}
        </div>
      </div>
      {v.round ? (
        <Card>
          <CardContent className="space-y-3 p-4 text-center">
            <p className="font-semibold">
              {v.round.finisher !== null && `${names[v.round.finisher]}: `}
              {v.round.how}
            </p>
            <p className="text-xs text-muted-foreground">En düşük puan kazanır. {v.handNo}/{v.handCount}. el</p>
            {!busy && <Button onClick={() => send({ t: "devam" })}>Yeni el</Button>}
          </CardContent>
        </Card>
      ) : (
        <>
          <Status strong={v.myTurn}>
            {!v.myTurn ? `${names[v.turn]} oynuyor` : !v.drawn ? "Taş çek" : picked === null ? "Atmak için bir taş seç" : v.opened ? "Taşı at ya da yerdeki bir pere dokunup işle" : "Seçili taşı at"}
          </Status>
          <div className="flex flex-wrap justify-center gap-2">
            {can && !v.drawn && (
              <>
                <Button onClick={() => act({ t: "cek" })}>Desteden çek</Button>
                {v.canTake && (
                  <Button variant="outline" onClick={() => act({ t: "al" })}>
                    Atılan taşı al
                  </Button>
                )}
              </>
            )}
            {can && v.drawn && (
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
        </>
      )}
      <div className="rounded-2xl bg-[#c98a5b] p-2.5">
        <div className="flex flex-wrap gap-x-2.5 gap-y-2">
          {v.melds.map((m) => (
            <span key={m.join()} className="flex border-b-2 border-emerald-700 pb-0.5">
              {m.map(tile)}
            </span>
          ))}
          {loose.map(tile)}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Perlerin toplamı {v.points}, çift sayın {v.pairs}. Açmak için 101 puan ya da 5 çift gerekir.
      </p>
    </div>
  );
}
