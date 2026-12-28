import { ART } from "@/lib/art/art";
import type { TarotCard } from "@/lib/content/fal";
import { range } from "@/lib/play/types";
import { cn } from "@/lib/utils";

const NIGHT = "#1f1838";
const GOLD = "#e8c07a";
const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
const COURT = ["Prens", "Şövalye", "Kraliçe", "Kral"];

// Dört takımın işareti, 20x20
const SUITS = [
  <g key="d"><path d="M9 19 11 3" stroke="#c98a5b" strokeWidth="3" strokeLinecap="round" /><path d="M11 5q5-4 6 1-4 3-6-1ZM10 11Q5 8 4 12q3 3 6-1Z" fill="#6cc3a0" /></g>,
  <path key="k" d="M4 3h12q0 9-5 10v3h4v2H5v-2h4v-3Q4 12 4 3Z" fill="#f43f5e" />,
  <g key="i"><path d="M10 1 12 5v9H8V5Z" fill="#cbd5e1" /><path d="M5 13h10v2H5Z" fill={GOLD} /><path d="M9 15h2v4H9Z" fill="#8d6a4a" /></g>,
  <g key="t"><circle cx="10" cy="10" r="8" fill={GOLD} /><path d="M10 4.500 11.700 8.300l4 .4-3 2.700.9 4L10 13.300l-3.600 2.100.9-4-3-2.700 4-.4Z" fill={NIGHT} /></g>,
];

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 78]], 2: [[50, 50], [50, 106]], 3: [[50, 40], [50, 78], [50, 116]], 4: [[32, 50], [68, 50], [32, 106], [68, 106]], 5: [[32, 46], [68, 46], [50, 78], [32, 110], [68, 110]],
  6: [[32, 42], [68, 42], [32, 78], [68, 78], [32, 114], [68, 114]], 7: [[32, 42], [68, 42], [50, 60], [32, 78], [68, 78], [32, 114], [68, 114]], 8: [[32, 42], [68, 42], [50, 60], [32, 78], [68, 78], [50, 96], [32, 114], [68, 114]],
  9: [[30, 42], [50, 42], [70, 42], [30, 78], [50, 78], [70, 78], [30, 114], [50, 114], [70, 114]], 10: [[32, 38], [68, 38], [50, 51], [32, 64], [68, 64], [32, 91], [68, 91], [50, 104], [32, 117], [68, 117]],
};

function Frame() {
  return (
    <>
      <rect width="100" height="164" rx="8" fill={NIGHT} />
      <rect x="4" y="4" width="92" height="156" rx="6" fill="none" stroke={GOLD} strokeWidth="1.200" />
      {[[10, 10], [90, 10], [10, 154], [90, 154]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.800" fill={GOLD} />)}
    </>
  );
}

export function TarotFace({ card, reversed, className }: { card: TarotCard; reversed?: boolean; className?: string }) {
  const court = card.suit !== null && card.rank > 10 ? card.rank - 11 : null;
  return (
    <svg viewBox="0 0 100 164" className={cn("w-full", reversed && "rotate-180", className)} role="img" aria-label={`${card.name}${reversed ? ", ters" : ""}`}>
      <Frame />
      {card.suit === null && card.art ? (
        <>
          {range(16).map((k) => <path key={k} d="M50 76V22" stroke={GOLD} strokeWidth=".7" opacity=".45" transform={`rotate(${k * 22.5} 50 76)`} />)}
          <circle cx="50" cy="76" r="33" fill="#f6e7d2" />
          <circle cx="50" cy="76" r="36" fill="none" stroke={GOLD} strokeWidth="1" />
          <g transform="translate(26 52)" dangerouslySetInnerHTML={{ __html: ART[card.art] }} />
          <text x="50" y="18" textAnchor="middle" fontSize="9" fill={GOLD} fontWeight="700">{ROMAN[card.rank]}</text>
        </>
      ) : court !== null ? (
        <>
          <circle cx="50" cy="66" r="15" fill="#f6c9a0" />
          <path d="M22 130q0-46 28-46t28 46Z" fill={["#e11d48", "#2563a0", "#7c5cc4", "#1f7a5c"][card.suit!]} />
          {court === 3 && <path d="M34 56 32 38l9 8 9-12 9 12 9-8-2 18Z" fill={GOLD} />}
          {court === 2 && <path d="M35 56q-3 20-4 26h8q-4-14 0-24ZM65 56q3 20 4 26h-8q4-14 0-24ZM36 55l3-12 6 6 5-9 5 9 6-6 3 12Z" fill={GOLD} />}
          {court === 1 && <path d="M34 66V54q16-14 32 0v12l-5-6H39Z" fill="#cbd5e1" />}
          {court === 0 && <path d="M33 58q4-16 30-12l5 8Z" fill="#8d6a4a" />}
          <circle cx="44" cy="67" r="1.600" fill={NIGHT} /><circle cx="56" cy="67" r="1.600" fill={NIGHT} /><path d="M46 73q4 3 8 0" stroke={NIGHT} strokeWidth="1.400" fill="none" strokeLinecap="round" />
          <g transform="translate(36 92) scale(1.400)">{SUITS[card.suit!]}</g>
          <text x="50" y="18" textAnchor="middle" fontSize="9" fill={GOLD} fontWeight="700">{COURT[court]}</text>
        </>
      ) : (
        <>
          <rect x="16" y="26" width="68" height="104" rx="6" fill="#f6e7d2" />
          {PIPS[card.rank].map(([x, y], k) => {
            const s = card.rank === 1 ? 2.4 : card.rank < 4 ? 1.3 : 0.95;
            return <g key={k} transform={`translate(${x - 10 * s} ${y - 10 * s}) scale(${s})`}>{SUITS[card.suit!]}</g>;
          })}
          <text x="50" y="18" textAnchor="middle" fontSize="9" fill={GOLD} fontWeight="700">{card.rank === 1 ? "As" : card.rank}</text>
        </>
      )}
      <text x="50" y="147" textAnchor="middle" fontSize={card.name.length > 15 ? 7.500 : 9} fill="#fbf3ea" fontWeight="600">{card.name}</text>
    </svg>
  );
}

export function TarotBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 164" className={cn("w-full", className)} aria-hidden="true">
      <Frame />
      {range(6).map((k) => <ellipse key={k} cx="50" cy="82" rx="34" ry="12" fill="none" stroke={GOLD} strokeWidth=".9" transform={`rotate(${k * 30} 50 82)`} />)}
      <g transform="translate(38 70) scale(.5)" dangerouslySetInnerHTML={{ __html: ART.kalp }} />
    </svg>
  );
}
