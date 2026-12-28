// Paylaşılan sayfaların çizimleri: çam ağacı ve pasta

import type { ReactNode } from "react";
import type { ArtName } from "@/lib/art/art";
import { range } from "@/lib/play/types";

export const ORNAMENT_ART: ArtName[] = ["kalp", "yildiz", "kartanesi", "hediye", "seker", "ayicik", "gul", "parilti", "lale", "tac"];

export function TreeSvg({ children }: { children?: ReactNode }) {
  return (
    <svg viewBox="0 0 100 130" className="h-full w-full" aria-hidden="true">
      <rect width="100" height="130" fill="#23305a" />
      {range(26).map((i) => <circle key={i} cx={(i * 37) % 100} cy={(i * 53) % 118} r={0.5 + (i % 3) * 0.3} fill="#fff" opacity=".8" />)}
      <ellipse cx="50" cy="126" rx="70" ry="13" fill="#eef4fb" />
      <rect x="45" y="106" width="10" height="14" fill="#7c4a2d" />
      <path d="M50 12 74 46H64l17 26H69l19 36H12l19-36H19l17-26H26Z" fill="#1f7a5c" />
      <path d="M50 12 74 46H64l17 26H69l19 36H50Z" fill="#17634a" />
      <path d="M31 46q19 9 38 0M24 74q26 12 52 0M16 102q34 13 68 0" fill="none" stroke="#e8c07a" strokeWidth="1.200" />
      <path d="M50 4l2.600 5.400 6 .8-4.400 4.100 1.100 5.900L50 17.300l-5.300 2.900 1.100-5.900-4.400-4.100 6-.8Z" fill="#fbbf24" />
      {children}
    </svg>
  );
}

export const CAKE_BASES = [{ t: "Vanilya", c: "#f6d9a8" }, { t: "Çikolata", c: "#7c4a2d" }, { t: "Kırmızı kadife", c: "#b91c3c" }, { t: "Havuç", c: "#d98b45" }];
export const CAKE_CREAMS = [{ t: "Pembe", c: "#f9a8b8" }, { t: "Beyaz", c: "#fff6ec" }, { t: "Mint", c: "#a7dcc3" }, { t: "Lila", c: "#c9b6ef" }, { t: "Çikolata", c: "#5b3522" }];
export const CAKE_TOPS = [{ t: "Çilek", c: "#e11d48" }, { t: "Kiraz", c: "#9f1239" }, { t: "Yaban mersini", c: "#4338ca" }, { t: "Fındık", c: "#a16207" }, { t: "Limon", c: "#facc15" }];

export function CakeSvg({ base, cream, top, candles }: { base: number; cream: number; top: number; candles: number }) {
  const b = CAKE_BASES[base].c;
  const c = CAKE_CREAMS[cream].c;
  const t = CAKE_TOPS[top].c;
  const shown = Math.min(candles, 24);
  const drip = (x: number, w: number, y: number, n: number) => `M${x} ${y}${range(n).map((i) => `q${w / n / 2} ${i % 2 ? 16 : 26} ${w / n} 0`).join("")}V${y - 12}q0-8-8-8H${x + 8}q-8 0-8 8Z`;
  return (
    <svg viewBox="0 0 240 220" className="mx-auto w-full max-w-xs" role="img" aria-label={`${candles} mumlu pasta`}>
      <ellipse cx="120" cy="202" rx="112" ry="12" fill="#cbd5e1" /><rect x="8" y="192" width="224" height="10" rx="5" fill="#e2e8f0" />
      <rect x="26" y="132" width="188" height="62" rx="8" fill={b} /><path d={drip(26, 188, 146, 8)} fill={c} />
      <rect x="58" y="80" width="124" height="54" rx="8" fill={b} /><path d={drip(58, 124, 94, 6)} fill={c} />
      {range(8).map((i) => <circle key={i} cx={38 + i * 23.500} cy={129} r="6" fill={t} stroke="#fff" strokeOpacity=".4" strokeWidth="1.500" />)}
      {range(shown).map((i) => {
        const row = i < 12 ? 0 : 1;
        const n = row ? shown - 12 : Math.min(shown, 12);
        const x = 120 + ((i % 12) - (n - 1) / 2) * 9.500;
        const y = row ? 62 : 70;
        return (
          <g key={i}>
            <rect x={x - 1.800} y={y - 22} width="3.600" height="26" rx="1" fill={["#38bdf8", "#f472b6", "#facc15", "#34d399"][i % 4]} />
            <path d={`M${x} ${y - 36}q5 7 0 12-5-5 0-12Z`} fill="#fb923c"><animate attributeName="opacity" values="1;.7;1" dur={`${1 + (i % 4) * 0.2}s`} repeatCount="indefinite" /></path>
          </g>
        );
      })}
    </svg>
  );
}
