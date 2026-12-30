// Oyun taşları: iskambil kartı, zar, okey ve domino taşı. Hepsi İkimiz için çizildi.

import { RANKS, SUITS, rankOf, suitOf } from "@/lib/play/kart";
import { FAKE, type Face, faceOf, isWild } from "@/lib/play/okey";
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

/** public/oyun altındaki görsellerin adları, SUITS ile aynı sırada */
export const SUIT_SLUGS = ["maca", "kupa", "karo", "sinek"];

// Sayı kartlarında işaretlerin yeri: [x, y], 100 x 142'lik kartta. Alt yarıdakiler ters basılır.
const L = 33;
const R = 67;
const PIPS_AT: Record<number, [number, number][]> = {
  2: [[50, 27], [50, 115]],
  3: [[50, 27], [50, 71], [50, 115]],
  4: [[L, 27], [R, 27], [L, 115], [R, 115]],
  5: [[L, 27], [R, 27], [50, 71], [L, 115], [R, 115]],
  6: [[L, 27], [R, 27], [L, 71], [R, 71], [L, 115], [R, 115]],
  7: [[L, 27], [R, 27], [50, 49], [L, 71], [R, 71], [L, 115], [R, 115]],
  8: [[L, 27], [R, 27], [50, 49], [L, 71], [R, 71], [50, 93], [L, 115], [R, 115]],
  9: [[L, 27], [R, 27], [L, 56], [R, 56], [50, 71], [L, 86], [R, 86], [L, 115], [R, 115]],
  10: [[L, 27], [R, 27], [50, 41.500], [L, 56], [R, 56], [L, 86], [R, 86], [50, 100.500], [L, 115], [R, 115]],
};

function CardFace({ c }: { c: number }) {
  const s = suitOf(c);
  const r = rankOf(c);
  const color = SUIT_COLORS[s];
  const mark = (x: number, y: number, size: number, flip = false) => (
    <path key={`${x}-${y}`} d={SUIT_PATHS[s]} transform={`translate(${x} ${y}) scale(${((flip ? -1 : 1) * size) / 48}) translate(-24 -24)`} fill={color} />
  );
  const corner = (
    <>
      <text x="12.500" y="24" textAnchor="middle" fontSize="25" fontWeight="800" letterSpacing="-2" fill={color}>
        {RANKS[r]}
      </text>
      {mark(12, 36, 17)}
    </>
  );
  return (
    <svg viewBox="0 0 100 142" className="h-full w-full" aria-hidden="true">
      <rect x=".5" y=".5" width="99" height="141" rx="9" fill="#fffdf8" stroke="#d8cbb8" />
      {r >= 10 ? (
        <>
          <rect x="23" y="13" width="54" height="116" rx="4" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.200" />
          {[0, 180].map((a) => (
            <image key={a} href={`/oyun/${RANKS[r]}-${SUIT_SLUGS[s]}.webp`} x="17" y="13.250" width="66" height="57.750" transform={`rotate(${a} 50 71)`} />
          ))}
          <path d="M23 71H77" stroke="#e8a917" strokeWidth="2" />
        </>
      ) : r === 0 ? (
        <image href={`/oyun/koz-${SUIT_SLUGS[s]}.webp`} x="23" y="44" width="54" height="54" />
      ) : (
        PIPS_AT[r + 1].map(([x, y]) => mark(x, y, 20, y > 71))
      )}
      {corner}
      <g transform="rotate(180 50 71)">{corner}</g>
    </svg>
  );
}

export function PlayingCard({ c, onClick, dim, className }: { c: number; onClick?: () => void; dim?: boolean; className?: string }) {
  const s = suitOf(c);
  const r = rankOf(c);
  const inner = <CardFace c={c} />;
  const cls = cn(
    "relative flex h-[74px] w-[52px] shrink-0 rounded-[9%/6.500%] shadow-[0_2px_5px_rgb(30_8_0/.35)] transition-transform",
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
    <img src="/oyun/kart-arka.svg" alt="" className={cn("h-[74px] w-[52px] shrink-0 rounded-[9%/6.500%] shadow-[0_2px_5px_rgb(30_8_0/.35)]", className)} />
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

const TILE_COLORS = ["#e11d48", "#2f2547", "#2563a0", "#c96a00"];
const TILE_NAMES = ["Kırmızı", "Siyah", "Mavi", "Sarı"];

// Renk ayırt etmek zorsa işaret de renge özel: kalp, halka, damla, yıldız
const TILE_MARKS = [
  <path key="0" d={SUIT_PATHS[1]} />,
  <circle key="1" cx="24" cy="24" r="14" fill="none" stroke="currentColor" strokeWidth="9" />,
  <path key="2" d="M24 3C31 14 40 22 40 31a16 15 0 0 1-32 0C8 22 17 14 24 3Z" />,
  <path key="3" d="m24 3 6 14 16 1.500-12 10.500 3.500 15.500L24 36l-13.500 8.500L14 29 2 18.500 18 17Z" />,
];

/** Okey taşı. Okey (joker) taşlar altın çerçeveyle parlar. */
export function OkeyTile({ id, okey, face, selected, onClick, small }: { id: number; okey: Face; face?: Face; selected?: boolean; onClick?: () => void; small?: boolean }) {
  const f = face ?? faceOf(id, okey);
  const fake = id >= FAKE;
  const wild = isWild(id, okey);
  const inner =
    fake && !face ? (
      <img src="/oyun/sahte.webp" alt="" className="mt-[12%] w-[74%]" />
    ) : (
      <>
        <span className="tas-sayi" style={{ color: TILE_COLORS[f.c] }}>
          {f.n}
        </span>
        <svg viewBox="0 0 48 48" fill="currentColor" style={{ color: TILE_COLORS[f.c] }} aria-hidden="true">
          {TILE_MARKS[f.c]}
        </svg>
      </>
    );
  const cls = cn("tas", small && "tas-kucuk", wild && "tas-okey", selected && "tas-secili");
  const label = fake && !face ? "Sahte okey" : `${TILE_NAMES[f.c]} ${f.n}${wild ? " (okey)" : ""}`;
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} aria-label={label} aria-pressed={selected} data-flip={`t${id}`}>
      {inner}
    </button>
  ) : (
    <span role="img" aria-label={label} className={cls} data-flip={`t${id}`}>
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
