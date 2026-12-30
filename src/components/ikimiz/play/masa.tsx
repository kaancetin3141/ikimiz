"use client";

// 101 Okey ve Batak masasının ortak parçaları: çerçeve, oyuncular, uçan taş ve kartlar.

import "./masa.css";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SUITS } from "@/lib/play/kart";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { SUIT_SLUGS } from "./pieces";

/**
 * Olayları sırayla gösterir ve kaçıncı olayda olduğumuzu döndürür.
 * Kendi hamlem beklemez; masaya dönünce son hamlemden sonrası oynatılır.
 */
export function useReplay<E extends { seat?: number }>(ev: E[], handNo: number, seat: number, wait: (e: E, prev?: E) => number): number {
  const [at, setAt] = useState(() => ({ handNo, k: ev.findLastIndex((e) => e.seat === seat) + 1 }));
  let k = at.handNo === handNo && at.k <= ev.length ? at.k : 0;
  while (k < ev.length && ev[k].seat === seat) k++;
  const ms = k < ev.length ? wait(ev[k], ev[k - 1]) : null;
  useEffect(() => {
    if (ms === null) return;
    const id = setTimeout(() => setAt({ handNo, k: k + 1 }), ms);
    return () => clearTimeout(id);
  }, [handNo, k, ms]);
  return k;
}

interface Box {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
}
/** Dönüşümlerden etkilenmeyen yer: uçuş sürerken de doğru ölçer */
function place(el: HTMLElement, root: HTMLElement): Box {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { el, x, y, w: el.offsetWidth };
}
const EASE = "cubic-bezier(0.22, 0.8, 0.3, 1)";

/**
 * `data-flip` taşıyan parçalar yer değiştirince eski yerinden yenisine uçar.
 * enter: yeni parçanın, exit: masadan kalkan parçanın gittiği yer (seçici), yoksa null.
 */
export function useFlip(enter: (id: string) => string | null, exit: (id: string) => string | null) {
  const root = useRef<HTMLDivElement>(null);
  const old = useRef(new Map<string, Box>());
  useLayoutEffect(() => {
    const r = root.current;
    if (!r) return;
    const now = new Map<string, Box>();
    r.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => now.set(el.dataset.flip!, place(el, r)));
    const prev = old.current;
    old.current = now;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = (sel: string | null) => {
      const el = sel && r.querySelector<HTMLElement>(sel);
      return el ? place(el, r) : null;
    };
    let fresh = 0;
    for (const [id, b] of now) {
      const was = prev.get(id);
      const from = was ?? at(enter(id));
      if (!from) continue;
      const dx = from.x - b.x;
      const dy = from.y - b.y;
      const s = was ? was.w / b.w : 0.55;
      const far = Math.hypot(dx, dy);
      if (far < 1 && Math.abs(s - 1) < 0.02) continue;
      const lift = Math.min(26, far * 0.12);
      b.el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 40 },
          { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - lift}px) scale(${(s + 1) / 2 + lift / 260})`, zIndex: 40, offset: 0.45 },
          { transform: "none", zIndex: 40 },
        ],
        { duration: 240 + Math.min(260, far * 0.8), easing: EASE, delay: was ? 0 : fresh++ * 38, fill: "backwards" }
      );
    }
    for (const [id, b] of prev) {
      if (now.has(id)) continue;
      const to = at(exit(id));
      if (!to) continue;
      const ghost = b.el.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("data-flip");
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, { position: "absolute", left: `${b.x}px`, top: `${b.y}px`, translate: "-50% -50%", margin: "0", zIndex: "30", pointerEvents: "none" });
      r.append(ghost);
      ghost.animate([{ transform: "none" }, { transform: `translate(${to.x - b.x}px, ${to.y - b.y}px) scale(0.3) rotate(20deg)`, opacity: 0.2 }], { duration: 420, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" }).finished.finally(() => ghost.remove());
    }
  });
  return root;
}

export function MasaKumas({ tone, score, className, children }: { tone: "cuha" | "kadife"; score: { name: string; value: ReactNode; sub?: string; active?: boolean }[]; className?: string; children: ReactNode }) {
  return (
    <div className="masa">
      <div className="masa-skor" style={{ gridTemplateColumns: `repeat(${score.length}, minmax(0, 1fr))` }}>
        {score.map((i) => (
          <div key={i.name}>
            <p className={cn("truncate text-xs", i.active && "font-bold text-[#ffd76a]")}>{i.name}</p>
            <p className="text-xl font-bold leading-tight tabular-nums">{i.value}</p>
            {i.sub && <p className="truncate text-xs opacity-85">{i.sub}</p>}
          </div>
        ))}
      </div>
      <div className={cn("masa-kumas", `masa-${tone}`, className)}>{children}</div>
    </div>
  );
}

const BOTS: Record<string, string> = { "Bot Ege": "ege", "Bot Ada": "ada", "Bot Can": "can" };

export function Koltuk({ seat, name, active, ours, say, className }: { seat: number; name: string; active: boolean; ours?: boolean; say?: string | null; className?: string }) {
  return (
    <span className={cn("relative flex w-[72px] flex-col items-center gap-1", active && "koltuk-sira", className)}>
      <span className="koltuk-resim" data-yer={`k${seat}`} style={{ "--halka": ours ? "#ff8fa8" : "#d9a441" } as React.CSSProperties}>
        {BOTS[name] ? (
          <img src={`/oyun/bot-${BOTS[name]}.webp`} alt="" width={42} height={42} className="rounded-b-full" />
        ) : (
          <span className="self-center font-display text-xl font-bold text-[#9f1239]">{name.slice(0, 1).toLocaleUpperCase("tr-TR")}</span>
        )}
        {say && (
          <span key={say} className="koltuk-balon">
            {say}
          </span>
        )}
      </span>
      <span className="max-w-full truncate rounded-full bg-black/35 px-2 text-xs leading-5">{name}</span>
    </span>
  );
}

export const KozResmi = ({ s, className }: { s: number; className?: string }) => <img src={`/oyun/koz-${SUIT_SLUGS[s]}.webp`} alt={SUITS[s]} width={160} height={160} className={className} />;

export const SuitPick = ({ onPick, busy }: { onPick: (s: number) => void; busy: boolean }) => (
  <div className="flex justify-center gap-2.5">
    {SUITS.map((name, s) => (
      <Button key={name} variant="outline" className="h-16 w-16 rounded-2xl p-0 transition-transform hover:-translate-y-1 active:scale-95" disabled={busy} onClick={() => onPick(s)} aria-label={name}>
        <KozResmi s={s} className="h-11 w-11" />
      </Button>
    ))}
  </div>
);

/** Kazanılan elde masaya yağan kozlar */
export function Yagmur() {
  return (
    <span className="yagmur" aria-hidden="true">
      {range(18).map((i) => (
        <img
          key={i}
          src={`/oyun/koz-${SUIT_SLUGS[i % 4]}.webp`}
          alt=""
          width={18 + ((i * 7) % 14)}
          style={{ left: `${(i * 37) % 97}%`, "--s": `${1.5 + ((i * 5) % 9) / 8}s`, "--g": `${((i * 11) % 13) / 14}s`, "--d": `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg` } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

/** El sonu: masanın üstünde açılan özet */
export function ElSonu({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center rounded-[20px] bg-black/45 p-4">
      <div className="masa-pat w-full max-w-xs space-y-3 rounded-2xl bg-card p-4 text-center text-card-foreground shadow-xl">
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </div>
  );
}
