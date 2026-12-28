// Oyun taşları: iskambil kartı, zar, okey ve domino taşı. Hepsi İkimiz için çizildi.

import { RANKS, SUITS, rankOf, suitOf } from "@/lib/play/kart";
import { FAKE, type Face, faceOf } from "@/lib/play/okey";
import { cn } from "@/lib/utils";

export const SUIT_PATHS = [
  "M24 4C18 14 6 19 6 29c0 6 4 10 9 10 3 0 6-1.500 7-4l-3 9h10l-3-9c1 2.500 4 4 7 4 5 0 9-4 9-10C42 19 30 14 24 4Z",
  "M24 42C17 36 6 28 6 18 6 11 11 7 16 7c4 0 6.500 2 8 5 1.500-3 4-5 8-5 5 0 10 4 10 11 0 10-11 18-18 24Z",
  "M24 3 40 24 24 45 8 24Z",
  "M24 4a9 9 0 0 0-8 13.500A9.500 9.500 0 1 0 22 33l-3 11h10l-3-11a9.500 9.500 0 1 0 6-15.500A9 9 0 0 0 24 4Z",
];
export const SUIT_COLORS = ["#2f2547", "#e11d48", "#ea7317", "#1f7a5c"];

export function Suit({ s, className }: { s: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-[1em] w-[1em]", className)} aria-label={SUITS[s]}>
      <path d={SUIT_PATHS[s]} fill={SUIT_COLORS[s]} />
    </svg>
  );
}

const CROWNS: Record<number, string> = {
  10: "M8 38 12 20l12 8 12-8 4 18Z",
  11: "M6 38 10 18l7 9 7-14 7 14 7-9 4 20Z",
  12: "M6 40V16l9 9 9-17 9 17 9-9v24Z",
};

export function PlayingCard({ c, onClick, dim, className }: { c: number; onClick?: () => void; dim?: boolean; className?: string }) {
  const s = suitOf(c);
  const r = rankOf(c);
  const inner = (
    <>
      <span className="absolute left-1 top-0.5 flex flex-col items-center text-[13px] font-bold leading-none" style={{ color: SUIT_COLORS[s] }}>
        {RANKS[r]}
        <Suit s={s} className="mt-0.5 h-2.5 w-2.5" />
      </span>
      {CROWNS[r] ? (
        <span className="relative mt-2 flex items-center justify-center">
          <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden="true">
            <path d={CROWNS[r]} fill="#fbbf24" />
            <rect x="8" y="36" width="32" height="6" rx="2" fill={SUIT_COLORS[s]} />
          </svg>
        </span>
      ) : (
        <Suit s={s} className="mt-2 h-7 w-7" />
      )}
    </>
  );
  const cls = cn(
    "relative flex h-[74px] w-[52px] shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white shadow-sm transition-transform",
    dim && "brightness-[.72]",
    onClick && "hover:-translate-y-2 focus-visible:-translate-y-2",
    className
  );
  const label = `${SUITS[s]} ${RANKS[r]}`;
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} aria-label={label}>
      {inner}
    </button>
  ) : (
    <span className={cls} role="img" aria-label={label}>
      {inner}
    </span>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-[74px] w-[52px] shrink-0 items-center justify-center rounded-lg border-2 border-white bg-rose-600 shadow-sm", className)} aria-hidden="true">
      <svg viewBox="0 0 48 48" className="h-6 w-6">
        <path d={SUIT_PATHS[1]} fill="#fda4af" />
      </svg>
    </span>
  );
}

const PIPS: Record<number, number[]> = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function Pips({ n, color, size }: { n: number; color: string; size: number }) {
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} aria-hidden="true">
      {PIPS[n].map((i) => (
        <circle key={i} cx={6 + (i % 3) * 9} cy={6 + Math.floor(i / 3) * 9} r={3} fill={color} />
      ))}
    </svg>
  );
}

export function Die({ n, used, className }: { n: number; used?: boolean; className?: string }) {
  return (
    <span role="img" aria-label={`Zar ${n}`} className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600 shadow", used && "opacity-35", className)}>
      <Pips n={n} color="#fff" size={34} />
    </span>
  );
}

export function DominoTile({ t, vertical, onClick, className }: { t: [number, number]; vertical?: boolean; onClick?: () => void; className?: string }) {
  const inner = (
    <>
      <Pips n={t[0]} color="#fff1e6" size={24} />
      <span className={vertical ? "h-px w-5 bg-white/40" : "h-5 w-px bg-white/40"} />
      <Pips n={t[1]} color="#fff1e6" size={24} />
    </>
  );
  const cls = cn("flex shrink-0 items-center justify-between rounded-lg bg-[#2f2547] p-1 shadow", vertical ? "h-[60px] w-8 flex-col" : "h-8 w-[60px]", className);
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} aria-label={`${t[0]}-${t[1]}`}>
      {inner}
    </button>
  ) : (
    <span role="img" aria-label={`${t[0]}-${t[1]}`} className={cls}>
      {inner}
    </span>
  );
}

const TILE_COLORS = ["#e11d48", "#2f2547", "#2563a0", "#d97706"];
const TILE_NAMES = ["Kırmızı", "Siyah", "Mavi", "Sarı"];

/** Okey taşı. Okey (joker) taşlarda altın çerçeve görünür. */
export function OkeyTile({ id, okey, face, selected, onClick, small }: { id: number; okey: Face; face?: Face; selected?: boolean; onClick?: () => void; small?: boolean }) {
  const f = face ?? faceOf(id, okey);
  const fake = id >= FAKE;
  const real = faceOf(id, okey);
  const wild = !fake && real.c === okey.c && real.n === okey.n;
  const inner = fake && !face ? (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path d={SUIT_PATHS[1]} fill="#7c5cc4" />
    </svg>
  ) : (
    <>
      <span className={cn("font-bold leading-none", small ? "text-sm" : "text-lg")} style={{ color: TILE_COLORS[f.c] }}>
        {f.n}
      </span>
      <span className={cn("mt-1 rounded-full", small ? "h-1.5 w-1.5" : "h-2 w-2")} style={{ background: TILE_COLORS[f.c] }} />
    </>
  );
  const cls = cn(
    "flex shrink-0 flex-col items-center justify-center rounded-md border bg-[#fff8ec] shadow-sm transition-transform",
    small ? "h-9 w-7" : "h-[52px] w-[38px]",
    wild ? "border-amber-400 ring-2 ring-amber-300" : "border-stone-300",
    selected && "-translate-y-2 ring-2 ring-rose-500"
  );
  const label = fake && !face ? "Sahte okey" : `${TILE_NAMES[f.c]} ${f.n}${wild ? " (okey)" : ""}`;
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} aria-label={label} aria-pressed={selected}>
      {inner}
    </button>
  ) : (
    <span role="img" aria-label={label} className={cls}>
      {inner}
    </span>
  );
}

export function ScoreRow({ items }: { items: { name: string; value: string | number; sub?: string; active?: boolean }[] }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((i) => (
        <div key={i.name} className={cn("rounded-xl border bg-card px-2 py-2 text-center", i.active && "border-primary bg-primary/5")}>
          <p className="truncate text-xs text-muted-foreground">{i.name}</p>
          <p className="text-lg font-bold leading-tight tabular-nums">{i.value}</p>
          {i.sub && <p className="truncate text-[11px] text-muted-foreground">{i.sub}</p>}
        </div>
      ))}
    </div>
  );
}

export function Status({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <p className={cn("min-h-5 text-center text-sm", strong ? "font-semibold text-primary" : "text-muted-foreground")} aria-live="polite">
      {children}
    </p>
  );
}
