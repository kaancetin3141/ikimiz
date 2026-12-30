"use client";

// King masası. Boş iki koltuğa bot oturur.

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { BatakView } from "@/lib/play/ihale";
import { ORDER } from "@/lib/play/ihale";
import type { TrickCard } from "@/lib/play/kart";
import { CEZALAR, type KingView } from "@/lib/play/king";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { SuitPick } from "./masa";
import { PlayingCard, ScoreRow, Status, Suit } from "./pieces";
import type { BoardProps } from "./play-table";

/** Benden başlayarak masanın sağından sırayla koltuklar */
export const around = (seat: number) => range(4).map((k) => ORDER[(ORDER.indexOf(seat) + k) % 4]);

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
