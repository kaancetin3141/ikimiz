"use client";

// Tarot, rüya yorumu, kader matrisi, 2027 burç yorumları, grubun burç uyumu

import { useMemo, useState } from "react";
import { Art } from "@/components/ikimiz/art/art";
import { PlayerSetup } from "@/components/ikimiz/games/players";
import { GameShell } from "@/components/ikimiz/games/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { arcanaOf, coupleDestiny, dailyTarot, DESTINY_POINTS, type Destiny, destiny, DREAMS, drawTarot, ENERGY, SPREADS, YEAR_2027 } from "@/lib/content/fal";
import { ZODIAC_SIGNS, zodiacScore } from "@/lib/content/games-more";
import { dayKeyOf } from "@/lib/day";
import { plain } from "@/lib/play/types";
import { useIkimizStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { type Back, ShareRow } from "./kit";
import { TarotBack, TarotFace } from "./tarot-card";

const FUN = "Eğlence içindir; önemli kararlarını fala bırakma.";

// ---------- Tarot ----------

export function TarotPage({ onBack }: Back) {
  const { me } = useIkimizStore();
  const [spread, setSpread] = useState<(typeof SPREADS)[number] | null>(null);
  const [cards, setCards] = useState<ReturnType<typeof drawTarot>>([]);
  const [open, setOpen] = useState(0);
  const start = (s: (typeof SPREADS)[number]) => {
    setSpread(s);
    setCards(s.daily ? dailyTarot(me?.id ?? "", dayKeyOf(new Date())) : drawTarot(s.slots.length, Math.random));
    setOpen(0);
  };
  if (!spread)
    return (
      <GameShell title="Tarot" desc={FUN} onBack={onBack}>
        <div className="mx-auto w-36"><TarotBack /></div>
        <div className="grid gap-3">
          {SPREADS.map((s) => (
            <button key={s.id} onClick={() => start(s)} className="rounded-2xl border bg-card p-4 text-left hover:border-primary/40">
              <span className="block font-semibold">{s.title}</span>
              <span className="block text-xs text-muted-foreground">{s.daily ? "Her gün tek kart, gün boyunca değişmez" : s.slots.join(", ")}</span>
            </button>
          ))}
        </div>
      </GameShell>
    );
  const done = open >= cards.length;
  return (
    <GameShell title={spread.title} desc={done ? undefined : "Bir niyet tut, sırayla kartlara dokun."} onBack={() => setSpread(null)}>
      <div className={cn("mx-auto grid gap-3", cards.length === 1 ? "max-w-44" : "grid-cols-3")}>
        {cards.map(({ card, reversed }, i) => (
          <button key={card.id} type="button" disabled={i !== open} onClick={() => setOpen(open + 1)} className={cn("space-y-1.5", i === open && "animate-pulse")} aria-label={i < open ? card.name : `${spread.slots[i]} kartını aç`}>
            {i < open ? <TarotFace card={card} reversed={reversed} /> : <TarotBack />}
            <span className="block text-center text-xs text-muted-foreground">{spread.slots[i]}</span>
          </button>
        ))}
      </div>
      {cards.slice(0, open).map(({ card, reversed }, i) => (
        <Card key={card.id}>
          <CardContent className="space-y-1.5 p-4">
            <p className="text-xs font-semibold text-primary">{spread.slots[i]}</p>
            <p className="font-display text-lg font-bold">{card.name}{reversed && " (ters)"}</p>
            <p className="text-sm">{reversed ? card.down : card.up}</p>
            <p className="text-sm text-muted-foreground">Aşkta: {card.love}</p>
          </CardContent>
        </Card>
      ))}
      {done && (
        <div className="space-y-3 text-center">
          <ShareRow text={`${spread.title}: ${cards.map(({ card, reversed }, i) => `${spread.slots[i]}: ${card.name}${reversed ? " (ters)" : ""}`).join(", ")}`} />
          {!spread.daily && <Button onClick={() => start(spread)}>Yeni açılım</Button>}
        </div>
      )}
    </GameShell>
  );
}

// ---------- Rüya ----------

export function RuyaPage({ onBack }: Back) {
  const [text, setText] = useState("");
  const words = plain(text).split(" ").filter((w) => w.length > 2);
  // Ekli kelimeler de bulunsun: "denizde" içinde "deniz"
  const hits = DREAMS.filter((d) => {
    const keys = plain(`${d.key} ${d.words}`).split(" ").filter((k) => k.length > 1);
    return words.some((w) => keys.some((k) => k === w || (k.length > 2 && w.startsWith(k)) || (w.length > 2 && k.startsWith(w))));
  });
  const shown = words.length ? hits : DREAMS;
  return (
    <GameShell title="Rüya Yorumu" desc="Rüyanı anlat ya da bir sembol ara. Eğlence içindir." onBack={onBack}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} placeholder="Denizde yüzüyordum, sonra bir kedi geldi..." aria-label="Rüyan" className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      {words.length > 0 && !hits.length && <p className="text-center text-sm text-muted-foreground">Bu rüyada bildiğimiz bir sembol yok. Başka bir kelime dene.</p>}
      <div className="grid gap-2">
        {shown.map((d) => (
          <Card key={d.key}>
            <CardContent className="p-4">
              <p className="font-semibold">{d.key}</p>
              <p className="text-sm text-muted-foreground">{d.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </GameShell>
  );
}

// ---------- Kader matrisi ----------

function MatrixSvg({ d }: { d: Destiny }) {
  const at: [keyof Destiny, number, number][] = [["a", 20, 150], ["b", 150, 20], ["c", 280, 150], ["d", 150, 280], ["ab", 58, 58], ["bc", 242, 58], ["cd", 242, 242], ["da", 58, 242], ["center", 150, 150]];
  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-sm" role="img" aria-label="Kader matrisi">
      <g fill="none" stroke="#7c5cc4" strokeWidth="2">
        <path d="M20 150 150 20l130 130-130 130Z" /><path d="M58 58h184v184H58Z" />
        <path d="M20 150h260M150 20v260M58 58l184 184M242 58 58 242" strokeWidth="1" opacity=".5" />
      </g>
      {at.map(([k, x, y]) => (
        <g key={k}>
          <circle cx={x} cy={y} r={k === "center" ? 24 : 18} fill={k === "center" ? "#e11d48" : "#1f1838"} stroke="#e8c07a" strokeWidth="2" />
          <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{d[k]}</text>
        </g>
      ))}
    </svg>
  );
}

export function KaderPage({ onBack }: Back) {
  const { me, partnerName } = useIkimizStore();
  const [mine, setMine] = useState("");
  const [theirs, setTheirs] = useState("");
  const [who, setWho] = useState<"ben" | "o" | "biz">("ben");
  const max = dayKeyOf(new Date());
  const ok = (s: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(s) && s <= max;
  const a = ok(mine) ? destiny(mine) : null;
  const b = ok(theirs) ? destiny(theirs) : null;
  const d = who === "ben" ? a : who === "o" ? b : a && b && coupleDestiny(a, b);
  return (
    <GameShell title="Kader Matrisi" desc={`Doğum tarihlerinden sekizgen harita. ${FUN}`} onBack={onBack}>
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">{me?.name}<Input type="date" max={max} value={mine} onChange={(e) => setMine(e.target.value)} /></label>
          <label className="space-y-1 text-sm">{partnerName()}<Input type="date" max={max} value={theirs} onChange={(e) => setTheirs(e.target.value)} /></label>
        </CardContent>
      </Card>
      <div className="grid grid-cols-3 gap-2">
        {([["ben", me?.name ?? "Sen", a], ["o", partnerName(), b], ["biz", "İkimiz", a && b]] as const).map(([k, t, has]) => (
          <Button key={k} variant={who === k ? "default" : "outline"} disabled={!has} onClick={() => setWho(k)}>{t}</Button>
        ))}
      </div>
      {d ? (
        <>
          <MatrixSvg d={d} />
          <div className="grid gap-2">
            {DESTINY_POINTS.map((p) => (
              <Card key={p.key}>
                <CardContent className="flex items-center gap-4 p-4">
                  <span className="w-14 shrink-0"><TarotFace card={arcanaOf(d[p.key])} /></span>
                  <span>
                    <span className="block font-semibold">{p.title}: {d[p.key]}, {arcanaOf(d[p.key]).name}</span>
                    <span className="block text-xs text-muted-foreground">{p.desc}</span>
                    <span className="mt-1 block text-sm">{ENERGY[d[p.key] - 1]}</span>
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
          <ShareRow text={`Kader matrisimde merkez ${d.center}: ${ENERGY[d.center - 1]}`} />
        </>
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground">Doğum tarihini gir. Tarihler kaydedilmez.</p>
      )}
    </GameShell>
  );
}

// ---------- 2027 burç ----------

export function Burc2027Page({ onBack }: Back) {
  const [id, setId] = useState<string | null>(null);
  const s = ZODIAC_SIGNS.find((z) => z.id === id);
  const y = id ? YEAR_2027[id] : null;
  return (
    <GameShell title="2027 Burç Yorumları" desc={s ? undefined : `Burcunu seç. ${FUN}`} onBack={s ? () => setId(null) : onBack}>
      {!s || !y ? (
        <div className="grid grid-cols-3 gap-3">
          {ZODIAC_SIGNS.map((z) => (
            <button key={z.id} onClick={() => setId(z.id)} className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-sm font-semibold hover:border-primary/40">
              <Art name={z.art} className="h-14 w-14" />
              {z.name}
            </button>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center gap-4">
              <Art name={s.art} className="h-20 w-20" />
              <div>
                <p className="font-display text-2xl font-bold">{s.name}</p>
                <p className="text-sm text-muted-foreground">{s.traits}</p>
              </div>
            </div>
            {([["Yılın havası", y.genel], ["Aşk", y.ask], ["İş ve para", y.is], ["Yılın önerisi", y.oneri]] as const).map(([t, x]) => (
              <div key={t}><p className="text-xs font-semibold text-primary">{t}</p><p className="text-sm">{x}</p></div>
            ))}
            <ShareRow text={`${s.name} için 2027: ${y.genel} ${y.ask}`} />
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}

// ---------- Grubun burç uyumu ----------

export function GrupBurcPage({ onBack }: Back) {
  const [names, setNames] = useState<string[] | null>(null);
  const [signs, setSigns] = useState<Record<string, string>>({});
  const ready = !!names?.every((n) => signs[n]);
  const pairs = useMemo(
    () => (names && ready ? names.flatMap((a, i) => names.slice(i + 1).map((b) => ({ a, b, n: zodiacScore(signs[a], signs[b]) }))).sort((x, y) => y.n - x.n) : []),
    [names, ready, signs]
  );
  if (!names)
    return (
      <GameShell title="Grubun Burç Uyumu" desc="Arkadaş grubunda kim kiminle uyumlu?" onBack={onBack}>
        <PlayerSetup min={3} max={12} start={setNames} label="Burçları seç" />
      </GameShell>
    );
  const avg = pairs.length ? Math.round(pairs.reduce((s, p) => s + p.n, 0) / pairs.length) : 0;
  return (
    <GameShell title="Grubun Burç Uyumu" onBack={() => setNames(null)}>
      <Card>
        <CardContent className="grid gap-2 p-4">
          {names.map((n) => (
            <label key={n} className="flex items-center justify-between gap-3 text-sm">
              {n}
              <select value={signs[n] ?? ""} onChange={(e) => setSigns({ ...signs, [n]: e.target.value })} className="h-10 w-40 rounded-md border bg-background px-3">
                <option value="" disabled>Burç seç</option>
                {ZODIAC_SIGNS.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
            </label>
          ))}
        </CardContent>
      </Card>
      {ready && (
        <Card className="border-primary/30">
          <CardContent className="space-y-3 p-5">
            <p className="text-center text-sm text-muted-foreground">Grubun uyumu</p>
            <p className="text-center font-display text-5xl font-bold text-primary">%{avg}</p>
            <p className="text-center text-sm">En uyumlu ikili: <b>{pairs[0].a} ve {pairs[0].b}</b>. Sabır isteyen ikili: <b>{pairs.at(-1)!.a} ve {pairs.at(-1)!.b}</b>.</p>
            {pairs.map((p) => (
              <div key={`${p.a}-${p.b}`} className="flex items-center gap-3 text-sm">
                <span className="w-2/5 truncate">{p.a} ve {p.b}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full bg-primary" style={{ width: `${p.n}%` }} /></span>
                <span className="w-10 text-right tabular-nums">%{p.n}</span>
              </div>
            ))}
            <ShareRow text={`Grubumuzun burç uyumu yüzde ${avg}. En uyumlu ikili ${pairs[0].a} ve ${pairs[0].b}.`} />
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}
