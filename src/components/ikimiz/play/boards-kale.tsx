"use client";

// Çağlar Boyu Savaş: iki kale arasında akan savaş alanı

import { ArrowUpCircle, Coins, TowerControl, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ERAS, type KaleSide, type KaleView, LANE, unitCost, UNITS, type UnitKind } from "@/lib/play/kale";
import { cn } from "@/lib/utils";
import { Status } from "./pieces";
import type { BoardProps } from "./play-table";

const KINDS: UnitKind[] = ["hizli", "menzilli", "agir", "kusatma"];
const SKY = ["#fde3c0", "#cfe8f5", "#d9dff2", "#e2ddd6", "#d7ccf5"];
const GROUND = ["#c98a5b", "#d9b56d", "#6fa36a", "#8b8378", "#7c5cc4"];
const STONE = ["#8d6a4a", "#f1e4c8", "#a3a3ad", "#a3563f", "#5b6ee1"];

/** 40x40 asker çizimi; çağ ilerledikçe başlık ve silah değişir */
function Fighter({ k, era, foe }: { k: UnitKind; era: number; foe: boolean }) {
  const main = foe ? "#2f2547" : "#e11d48";
  const metal = ["#8d6a4a", "#d9a441", "#a3a3ad", "#57534e", "#38bdf8"][era];
  const hat = [
    <path key="h" d="M13 10q7-7 14 0Z" fill="#6b4226" />,
    <path key="h" d="M13 11q7-9 14 0ZM19 1h2v5h-2Z" fill={metal} />,
    <path key="h" d="M13 13V8q7-6 14 0v5l-7-3Z" fill={metal} />,
    <path key="h" d="M12 10q8-8 16 0h2v2H10v-2Z" fill={metal} />,
    <path key="h" d="M12 13q0-10 8-10t8 10Z" fill={metal} opacity=".75" />,
  ][era];
  if (k === "kusatma")
    return (
      <>
        {era === 0 ? <path d="M5 20h26l6 4-6 4H5Z" fill={metal} /> : era < 3 ? <path d="M9 28 26 8l3 2-15 20ZM25 5h7v7h-7Z" fill={metal} /> : <path d="M8 24 32 10l3 6-24 15Z" fill={metal} />}
        <path d="M6 27h26v5H6Z" fill={main} />
        <circle cx="11" cy="34" r="4.500" fill="#44342a" />
        <circle cx="27" cy="34" r="4.500" fill="#44342a" />
      </>
    );
  const wheel = k === "hizli" && era > 0;
  return (
    <>
      {wheel &&
        (era < 3 ? (
          <path d="M5 25q14-5 24 0l5-7 4 3-4 8v9h-3v-7H11v7H8v-7Z" fill="#8d6a4a" />
        ) : era === 3 ? (
          <><circle cx="10" cy="33" r="5" fill="#292524" /><circle cx="30" cy="33" r="5" fill="#292524" /><path d="M9 30h22l-4-6H13Z" fill={metal} /></>
        ) : (
          <path d="M4 33h32l-4 4H8Z" fill={metal} />
        ))}
      {!wheel && <path d="M15 28h4v9h-4ZM21 28h4v9h-4Z" fill="#44342a" />}
      <rect x="13" y="17" width="14" height="13" rx="4" fill={main} />
      <circle cx="20" cy="12" r="6" fill="#f6c9a0" />
      {hat}
      {k === "menzilli" && (era < 3 ? <path d="M29 12q9 9 0 18M29 12v18M22 21h14" stroke={metal} strokeWidth="2" fill="none" /> : <path d="M20 20h18v3H26v4h-4Z" fill={metal} />)}
      {k === "agir" && <path d="M25 15h10v9q0 5-5 7-5-2-5-7Z" fill={metal} stroke="#fff" strokeWidth="1" />}
      {k === "hizli" && <path d="M26 22 37 14l1 2-11 9Z" fill={metal} />}
    </>
  );
}

function Castle({ era, tower, foe }: { era: number; tower: number; foe: boolean }) {
  const c = STONE[era];
  return (
    <svg viewBox="0 0 60 100" className={cn("absolute bottom-5 h-28 w-16", foe ? "right-0 -scale-x-100" : "left-0")} aria-hidden="true">
      <path d="M0 40h8v-8h8v8h8v-8h8v8h12v60H0Z" fill={c} />
      <path d={`M36 ${46 - tower * 6}h5v-6h5v6h5v-6h5v6h2V100H36Z`} fill={c} stroke="#00000022" />
      <path d="M10 100V78q8-12 16 0v22Z" fill="#44342a" />
      <path d="M16 32V6" stroke="#44342a" strokeWidth="2" />
      <path d="M17 7h18l-5 6 5 6H17Z" fill={foe ? "#2f2547" : "#e11d48"} />
    </svg>
  );
}

const Bar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <div className="h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
    <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
  </div>
);

export function KaleBoard({ v, names, seat, busy, send }: BoardProps<KaleView, unknown>) {
  const { me, other } = v;
  const units = (s: KaleSide, foe: boolean) =>
    s.units.map((u, i) => {
      const pos = 9 + ((foe ? LANE - u.x : u.x) / LANE) * 82;
      return (
        <div key={`${foe}-${u.id}`} className="absolute bottom-4 w-9 -translate-x-1/2 transition-[left] duration-300 ease-linear" style={{ left: `${pos}%`, marginBottom: (i % 3) * 5, zIndex: 10 - (i % 3) }}>
          <div className="mx-1 mb-0.5 h-1 rounded bg-black/20">
            <div className="h-full rounded" style={{ width: `${u.hp * 100}%`, background: foe ? "#2f2547" : "#e11d48" }} />
          </div>
          <svg viewBox="0 0 40 40" className={cn("h-9 w-9", foe && "-scale-x-100")} aria-hidden="true">
            <Fighter k={u.k} era={u.era} foe={foe} />
          </svg>
        </div>
      );
    });
  const flash = v.boom && v.t - v.boom.t < 900;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 text-xs">
        {([[names[seat], me, "#e11d48"], [names[1 - seat], other, "#2f2547"]] as const).map(([name, s, color]) => (
          <div key={name} className="space-y-1">
            <p className="flex justify-between gap-1">
              <b className="truncate">{name}</b>
              <span className="text-muted-foreground">{ERAS[s.era]}</span>
            </p>
            <Bar value={s.hp} max={s.max} color={color} />
            <p className="tabular-nums text-muted-foreground">{s.hp} can</p>
          </div>
        ))}
      </div>
      <div className="relative h-48 overflow-hidden rounded-2xl border" style={{ background: SKY[Math.max(me.era, other.era)] }}>
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute bottom-6 h-24 w-full opacity-30" aria-hidden="true">
          <path d="M0 80V50L60 20l50 34 60-44 70 50 60-32 100 40v12Z" fill={GROUND[me.era]} />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-7" style={{ background: `linear-gradient(90deg, ${GROUND[me.era]}, ${GROUND[other.era]})` }} />
        <Castle era={me.era} tower={me.tower} foe={false} />
        <Castle era={other.era} tower={other.tower} foe />
        {units(me, false)}
        {units(other, true)}
        {flash && <div className={cn("absolute inset-y-0 w-2/3 animate-pulse bg-amber-300/60", v.boom!.mine ? "right-0" : "left-0")} />}
        <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-white/70 px-2 py-0.5 text-xs tabular-nums text-stone-800">
          {Math.floor(v.t / 60000)}:{String(Math.floor((v.t % 60000) / 1000)).padStart(2, "0")}
          {v.overtime && " uzatma"}
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="flex items-center gap-1 font-bold tabular-nums">
          <Coins className="h-4 w-4 text-amber-500" />
          {me.gold}
        </span>
        <span className="flex-1">
          <Bar value={me.xp} max={me.xpNeed ?? 1} color="#7c5cc4" />
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">{me.xpNeed ? `${me.xp}/${me.xpNeed} deneyim` : "Son çağ"}</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {KINDS.map((k) => {
          const cost = unitCost(k, me.era);
          return (
            <button key={k} type="button" disabled={busy || me.gold < cost} onClick={() => send({ t: "asker", k })} className="rounded-xl border bg-card px-1 py-2 text-center disabled:opacity-40">
              <svg viewBox="0 0 40 40" className="mx-auto h-9 w-9" aria-hidden="true">
                <Fighter k={k} era={me.era} foe={false} />
              </svg>
              <span className="block text-[11px] leading-tight">{UNITS[k].names[me.era]}</span>
              <span className="block text-xs font-semibold tabular-nums text-amber-600">{cost}</span>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" className="h-auto min-h-11 flex-col gap-0 px-1 py-1.5 text-xs" disabled={busy || me.xpNeed === null || me.xp < me.xpNeed} onClick={() => send({ t: "cag" })}>
          <ArrowUpCircle className="h-4 w-4" />
          Çağ atla
        </Button>
        <Button variant="outline" className="h-auto min-h-11 flex-col gap-0 px-1 py-1.5 text-xs" disabled={busy || me.tower >= 5 || me.gold < me.towerCost} onClick={() => send({ t: "kule" })}>
          <TowerControl className="h-4 w-4" />
          {me.tower >= 5 ? "Kule tam" : `Kule (${me.towerCost})`}
        </Button>
        <Button variant="outline" className="h-auto min-h-11 flex-col gap-0 px-1 py-1.5 text-xs" disabled={busy || me.special > 0} onClick={() => send({ t: "ozel" })}>
          <Zap className="h-4 w-4" />
          {me.special > 0 ? `${me.special} sn` : "Özel saldırı"}
        </Button>
      </div>
      <Card>
        <CardContent className="p-3">
          <Status>Hızlı menzilliyi, menzilli ağırı, ağır hızlıyı yener. Kuşatma kaleye çok vurur.</Status>
        </CardContent>
      </Card>
    </div>
  );
}
