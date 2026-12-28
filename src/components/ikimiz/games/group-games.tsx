"use client";

// Kalabalıkla oynanan oyunlar: Imposter, Vampir Köylü, Tombala, Çekiliş

import { useEffect, useState } from "react";
import { Eye, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { IMPOSTER_FOOTBALL, IMPOSTER_PACKS, type RoleKey, ROLES } from "@/lib/content/party-content";
import { pick, range, shuffled } from "@/lib/play/types";
import { cn } from "@/lib/utils";
import { PlayerSetup } from "./players";
import { GameShell, PassScreen } from "./shared";

const rnd = Math.random;
type Back = { onBack: () => void };

function NamePick({ names, onPick, skip }: { names: string[]; onPick: (n: string) => void; skip?: () => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {names.map((n) => (
        <Button key={n} variant="outline" className="h-12" onClick={() => onPick(n)}>
          {n}
        </Button>
      ))}
      {skip && (
        <Button variant="ghost" className="col-span-2" onClick={skip}>
          Kimse
        </Button>
      )}
    </div>
  );
}

// ---------- Imposter Kim? ----------

function Imposter({ onBack, football }: Back & { football: boolean }) {
  const [pack, setPack] = useState(IMPOSTER_PACKS[0].id);
  const [g, setG] = useState<{ names: string[]; word: string; hint: string; who: string; i: number; seen: boolean; phase: "dagit" | "konus" | "oyla" | "son"; vote?: string; first: string } | null>(null);
  const begin = (names: string[]) => {
    const [word, hint] = pick(football ? IMPOSTER_FOOTBALL : IMPOSTER_PACKS.find((p) => p.id === pack)!.words, rnd);
    setG({ names, word, hint, who: pick(names, rnd), i: 0, seen: false, phase: "dagit", first: pick(names, rnd) });
  };
  const title = football ? "Futbolcu Imposter" : "Imposter Kim?";
  if (!g)
    return (
      <GameShell title={title} desc="Biri hariç herkes aynı kelimeyi görür. Sırayla ipucu verin, imposter'ı bulun." onBack={onBack}>
        {!football && (
          <div className="flex flex-wrap gap-2">
            {IMPOSTER_PACKS.map((p) => (
              <Button key={p.id} size="sm" variant={pack === p.id ? "default" : "outline"} onClick={() => setPack(p.id)}>
                {p.title}
              </Button>
            ))}
          </div>
        )}
        <PlayerSetup min={3} max={12} start={begin} />
      </GameShell>
    );
  const name = g.names[g.i];
  const imp = name === g.who;
  return (
    <GameShell title={title} onBack={() => setG(null)}>
      {g.phase === "dagit" && !g.seen && <PassScreen to={name} hint="Kelimeni yalnızca sen gör." onReady={() => setG({ ...g, seen: true })} />}
      {g.phase === "dagit" && g.seen && (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <Art name={imp ? "imposter" : football ? "top" : "konusma"} className="mx-auto h-16 w-16" />
            <p className="text-sm text-muted-foreground">{imp ? "Sen imposter'sın. İpucun:" : football ? "Futbolcu:" : "Kelime:"}</p>
            <p className="font-display text-3xl font-bold">{imp ? g.hint : g.word}</p>
            <Button onClick={() => setG(g.i + 1 < g.names.length ? { ...g, i: g.i + 1, seen: false } : { ...g, phase: "konus" })}>Gördüm, gizle</Button>
          </CardContent>
        </Card>
      )}
      {g.phase === "konus" && (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <Art name="konusma" className="mx-auto h-16 w-16" />
            <p className="font-display text-xl font-bold">{g.first} başlasın</p>
            <p className="text-sm text-muted-foreground">Sırayla kelimeyi ele vermeyen birer ipucu söyleyin. İki tur sonra oylayın.</p>
            <Button onClick={() => setG({ ...g, phase: "oyla" })}>Oylamaya geç</Button>
          </CardContent>
        </Card>
      )}
      {g.phase === "oyla" && (
        <div className="space-y-3">
          <p className="text-center font-semibold">Parmakla gösterin: en çok oyu kim aldı?</p>
          <NamePick names={g.names} onPick={(vote) => setG({ ...g, vote, phase: "son" })} />
        </div>
      )}
      {g.phase === "son" && (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <Art name={g.vote === g.who ? "kupa" : "imposter"} className="mx-auto h-16 w-16" />
            <p className="font-display text-2xl font-bold">{g.vote === g.who ? "Yakaladınız" : `${g.who} kaçtı`}</p>
            <p className="text-sm text-muted-foreground">
              Imposter {g.who} idi. {football ? "Futbolcu" : "Kelime"}: <b className="text-foreground">{g.word}</b>
              {g.vote === g.who && ". Imposter kelimeyi bilirse yine de o kazanır."}
            </p>
            <Button onClick={() => begin(g.names)}>
              <RotateCcw className="h-4 w-4" />
              Yeni tur
            </Button>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}
export const ImposterGame = (p: Back) => <Imposter {...p} football={false} />;
export const FutbolcuImposterGame = (p: Back) => <Imposter {...p} football />;

// ---------- Vampir Köylü ----------

type VPhase = "rol" | "gece" | "vampir" | "doktor" | "gozcu" | "gozcu-cevap" | "sabah" | "oyla" | "son";
interface V {
  roles: Record<string, RoleKey>;
  alive: string[];
  i: number;
  seen: boolean;
  phase: VPhase;
  day: number;
  kill?: string;
  save?: string;
  peek?: string;
  news: string;
}

const NARRATE: Partial<Record<VPhase, string>> = {
  gece: "Gece oldu. Herkes gözlerini kapatsın.",
  vampir: "Vampirler gözlerini açsın ve kurbanını seçsin.",
  doktor: "Vampirler gözlerini kapatsın. Doktor gözlerini açsın ve birini korusun.",
  gozcu: "Doktor gözlerini kapatsın. Gözcü gözlerini açsın ve birini sorsun.",
  sabah: "Gün doğdu. Herkes gözlerini açsın.",
};

function vampireDeal(names: string[]): V {
  const n = names.length;
  const vamps = n >= 12 ? 3 : n >= 8 ? 2 : 1;
  const bag: RoleKey[] = [...range(vamps).map(() => "vampir" as const), "doktor", "gozcu"];
  const roles = shuffled([...bag, ...range(n - bag.length).map(() => "koylu" as const)], rnd);
  return { roles: Object.fromEntries(names.map((x, i) => [x, roles[i]])), alive: names, i: 0, seen: false, phase: "rol", day: 1, news: "" };
}

export function VampirGame({ onBack }: Back) {
  const [v, setV] = useState<V | null>(null);
  const [voice, setVoice] = useState(true);
  const phase = v?.phase;
  useEffect(() => {
    const text = phase && NARRATE[phase];
    if (!voice || !text || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    return () => speechSynthesis.cancel();
  }, [phase, voice]);

  if (!v)
    return (
      <GameShell title="Vampir Köylü" desc="Anlatıcı telefon: rolleri dağıtır, geceyi yönetir. Telefonu ortaya koyun." onBack={onBack}>
        <PlayerSetup min={5} max={16} start={(n) => setV(vampireDeal(n))} label="Rolleri dağıt" />
      </GameShell>
    );
  const names = Object.keys(v.roles);
  const has = (r: RoleKey) => v.alive.some((n) => v.roles[n] === r);
  /** Ölen kişiyi çıkarır; oyun bittiyse sonuca geçer */
  const settle = (alive: string[], news: string, next: VPhase): V => {
    const vamps = alive.filter((n) => v.roles[n] === "vampir").length;
    const done = vamps === 0 || vamps * 2 >= alive.length;
    return { ...v, alive, news, phase: done ? "son" : next, day: next === "gece" ? v.day + 1 : v.day, kill: undefined, save: undefined, peek: undefined };
  };
  const dawn = (x: V) => {
    const dead = x.kill && x.kill !== x.save ? x.kill : null;
    setV(settle(dead ? v.alive.filter((n) => n !== dead) : v.alive, dead ? `${dead} bu gece aramızdan ayrıldı.` : "Bu gece kimse ölmedi.", "sabah"));
  };
  // Ölmüş rolün sırası da okunur ki kim olduğu anlaşılmasın
  const turn = (title: string, body: React.ReactNode) => (
    <Card className="border-none bg-[#1f1838] text-white">
      <CardContent className="space-y-4 p-6 text-center">
        <Art name="yildiz" className="mx-auto h-14 w-14" />
        <p className="font-display text-xl font-bold">{title}</p>
        <div className="text-foreground">{body}</div>
      </CardContent>
    </Card>
  );
  const role = ROLES[v.roles[names[v.i]]];
  const fake = (go: () => void) => (
    <Button variant="secondary" onClick={go}>
      Devam
    </Button>
  );
  return (
    <GameShell title="Vampir Köylü" onBack={() => setV(null)}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {v.day}. gün, {v.alive.length} kişi hayatta
        </span>
        <Button variant="ghost" size="sm" onClick={() => setVoice(!voice)}>
          {voice ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {voice ? "Ses açık" : "Ses kapalı"}
        </Button>
      </div>
      {v.phase === "rol" && !v.seen && <PassScreen to={names[v.i]} hint="Rolünü yalnızca sen gör." onReady={() => setV({ ...v, seen: true })} />}
      {v.phase === "rol" && v.seen && (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <Art name={role.art} className="mx-auto h-20 w-20" />
            <p className="font-display text-3xl font-bold">{role.title}</p>
            <p className="text-sm text-muted-foreground">{role.desc}</p>
            {v.roles[names[v.i]] === "vampir" && names.filter((n) => v.roles[n] === "vampir").length > 1 && (
              <p className="text-sm">Diğer vampir: {names.filter((n) => v.roles[n] === "vampir" && n !== names[v.i]).join(", ")}</p>
            )}
            <Button onClick={() => setV(v.i + 1 < names.length ? { ...v, i: v.i + 1, seen: false } : { ...v, phase: "gece" })}>Gördüm, gizle</Button>
          </CardContent>
        </Card>
      )}
      {v.phase === "gece" && turn("Gece oldu, herkes gözünü kapatsın", <Button variant="secondary" onClick={() => setV({ ...v, phase: "vampir" })}>Herkes kapattı</Button>)}
      {v.phase === "vampir" && turn("Vampirler kurbanını seçiyor", <NamePick names={v.alive.filter((n) => v.roles[n] !== "vampir")} onPick={(kill) => setV({ ...v, kill, phase: "doktor" })} />)}
      {v.phase === "doktor" && turn("Doktor birini koruyor", has("doktor") ? <NamePick names={v.alive} onPick={(save) => setV({ ...v, save, phase: "gozcu" })} /> : fake(() => setV({ ...v, phase: "gozcu" })))}
      {v.phase === "gozcu" && turn("Gözcü birini soruyor", has("gozcu") ? <NamePick names={v.alive.filter((n) => v.roles[n] !== "gozcu")} onPick={(peek) => setV({ ...v, peek, phase: "gozcu-cevap" })} /> : fake(() => dawn(v)))}
      {v.phase === "gozcu-cevap" && turn(`${v.peek} ${v.roles[v.peek!] === "vampir" ? "vampir" : "vampir değil"}`, fake(() => dawn(v)))}
      {v.phase === "sabah" && (
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <Art name="gunes" className="mx-auto h-14 w-14" />
            <p className="font-display text-xl font-bold">{v.news}</p>
            <p className="text-sm text-muted-foreground">Tartışın. Vampir kim? Hazır olunca oylayın.</p>
            <Button onClick={() => setV({ ...v, phase: "oyla" })}>Oylamaya geç</Button>
          </CardContent>
        </Card>
      )}
      {v.phase === "oyla" && (
        <div className="space-y-3">
          <p className="text-center font-semibold">Köy kimi gönderiyor?</p>
          <NamePick names={v.alive} onPick={(n) => setV(settle(v.alive.filter((x) => x !== n), `${n} köyden gönderildi. Rolü: ${ROLES[v.roles[n]].title}.`, "gece"))} skip={() => setV(settle(v.alive, "", "gece"))} />
        </div>
      )}
      {v.phase === "gece" && v.news && <p className="text-center text-sm text-muted-foreground">{v.news}</p>}
      {v.phase === "son" && (
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <Art name={has("vampir") ? "vampir" : "ev"} className="mx-auto h-16 w-16" />
            <p className="font-display text-2xl font-bold">{has("vampir") ? "Vampirler kazandı" : "Köylüler kazandı"}</p>
            <p className="text-sm text-muted-foreground">{v.news}</p>
            <div className="grid grid-cols-2 gap-2 text-left text-sm">
              {names.map((n) => (
                <span key={n} className={cn("flex items-center gap-2 rounded-lg bg-muted px-3 py-2", !v.alive.includes(n) && "opacity-50")}>
                  <Art name={ROLES[v.roles[n]].art} className="h-5 w-5" />
                  {n}
                </span>
              ))}
            </div>
            <Button onClick={() => setV(vampireDeal(names))}>
              <RotateCcw className="h-4 w-4" />
              Aynı ekiple yeniden
            </Button>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}

// ---------- Tombala ----------

/** 3 satır, 9 sütun; her satırda 5 sayı, her sütunda kendi onluğu */
export function tombalaCard(rng: () => number): (number | null)[][] {
  for (;;) {
    const rows = range(3).map(() => shuffled(range(9), rng).slice(0, 5));
    // Boş sütun kalmasın
    if (range(9).some((c) => !rows.some((r) => r.includes(c)))) continue;
    const grid: (number | null)[][] = range(3).map(() => range(9).map(() => null));
    for (const c of range(9)) {
      const lo = c === 0 ? 1 : c * 10;
      const hi = c === 8 ? 90 : c * 10 + 9;
      const used = range(3).filter((r) => rows[r].includes(c));
      const nums = shuffled(range(hi - lo + 1).map((i) => lo + i), rng).slice(0, used.length).sort((a, b) => a - b);
      used.forEach((r, i) => (grid[r][c] = nums[i]));
    }
    return grid;
  }
}

const PRIZES = ["Birinci çinko", "İkinci çinko", "Tombala"];

export function TombalaGame({ onBack }: Back) {
  const [g, setG] = useState<{ cards: { name: string; grid: (number | null)[][] }[]; bag: number[]; drawn: number[]; won: string[][] } | null>(null);
  const [auto, setAuto] = useState(false);
  const begin = (names: string[]) => setG({ cards: names.map((name) => ({ name, grid: tombalaCard(rnd) })), bag: shuffled(range(90).map((i) => i + 1), rnd), drawn: [], won: [] });
  const over = !!g && g.won.length === 3;
  const draw = () =>
    setG((x) => {
      if (!x || x.won.length === 3 || !x.bag.length) return x;
      const drawn = [...x.drawn, x.bag[0]];
      const rows = x.cards.map((c) => ({ name: c.name, n: c.grid.filter((r) => r.every((k) => k === null || drawn.includes(k))).length }));
      const won = [...x.won];
      for (let k = won.length; k < 3; k++) {
        const who = rows.filter((r) => r.n > k).map((r) => r.name);
        if (!who.length) break;
        won.push(who);
      }
      return { ...x, bag: x.bag.slice(1), drawn, won };
    });
  const running = auto && !!g && !over;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(draw, 2500);
    return () => clearInterval(id);
  }, [running]);
  if (!g)
    return (
      <GameShell title="Tombala" desc="Torbadan sayı çek; kartlar kendiliğinden işaretlenir." onBack={onBack}>
        <PlayerSetup min={2} max={8} start={begin} label="Kartları dağıt" />
      </GameShell>
    );
  const last = g.drawn.at(-1);
  return (
    <GameShell title="Tombala" onBack={() => setG(null)}>
      <Card className="bg-gradient-to-br from-primary/10 to-transparent">
        <CardContent className="space-y-3 p-5 text-center">
          <p className="font-display text-6xl font-bold tabular-nums">{last ?? "-"}</p>
          <p className="min-h-5 text-xs tabular-nums text-muted-foreground">{g.drawn.slice(-9, -1).reverse().join("  ")}</p>
          {over ? (
            <Button onClick={() => begin(g.cards.map((c) => c.name))}>
              <RotateCcw className="h-4 w-4" />
              Yeni oyun
            </Button>
          ) : (
            <div className="flex justify-center gap-2">
              <Button onClick={draw}>Sayı çek</Button>
              <Button variant="outline" onClick={() => setAuto(!auto)}>
                {auto ? "Durdur" : "Kendi çeksin"}
              </Button>
            </div>
          )}
          {g.won.map((w, i) => (
            <p key={PRIZES[i]} className="text-sm font-semibold text-primary">
              {PRIZES[i]}: {w.join(", ")}
            </p>
          ))}
        </CardContent>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        {g.cards.map((c) => (
          <Card key={c.name}>
            <CardContent className="space-y-2 p-3">
              <p className="text-sm font-semibold">{c.name}</p>
              <div className="grid grid-cols-9 gap-0.5">
                {c.grid.flat().map((n, i) => (
                  <span key={i} className={cn("flex aspect-square items-center justify-center rounded text-xs font-semibold tabular-nums", n === null ? "bg-muted/60" : g.drawn.includes(n) ? "bg-primary text-primary-foreground" : "border bg-background")}>
                    {n}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </GameShell>
  );
}

// ---------- Çekiliş ----------

export function CekilisGame({ onBack }: Back) {
  const [names, setNames] = useState<string[] | null>(null);
  const [mode, setMode] = useState<"kazanan" | "takim" | "hediye">("kazanan");
  const [count, setCount] = useState(1);
  const [out, setOut] = useState<string[][] | null>(null);
  const [secret, setSecret] = useState<number | null>(null);
  if (!names)
    return (
      <GameShell title="Çekiliş" desc="Kazanan seç, takımlara böl ya da hediyeleşme eşlerini çek." onBack={onBack}>
        <PlayerSetup min={2} max={40} start={setNames} label="Devam" />
      </GameShell>
    );
  const limit = mode === "kazanan" ? names.length : Math.floor(names.length / 2);
  const run = () => {
    const s = shuffled(names, rnd);
    if (mode === "kazanan") setOut(s.slice(0, count).map((n) => [n]));
    else if (mode === "takim") setOut(range(count).map((k) => s.filter((_, i) => i % count === k)));
    // Halka hâlinde eşleşme: kimse kendine çıkmaz
    else setOut(s.map((n, i) => [n, s[(i + 1) % s.length]]));
    setSecret(null);
  };
  return (
    <GameShell title="Çekiliş" onBack={() => (out ? setOut(null) : setNames(null))}>
      {!out ? (
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-3 gap-2">
              {([["kazanan", "Kazanan"], ["takim", "Takımlar"], ["hediye", "Hediye"]] as const).map(([k, t]) => (
                <Button key={k} variant={mode === k ? "default" : "outline"} onClick={() => { setMode(k); setCount(k === "takim" ? 2 : 1); }}>
                  {t}
                </Button>
              ))}
            </div>
            {mode !== "hediye" && (
              <label className="block space-y-1 text-sm">
                {mode === "kazanan" ? "Kaç kazanan?" : "Kaç takım?"}
                <Input type="number" min={mode === "takim" ? 2 : 1} max={limit} value={count} onChange={(e) => setCount(Math.min(Math.max(1, limit), Math.max(mode === "takim" ? 2 : 1, Number(e.target.value) || 1)))} />
              </label>
            )}
            <Button className="w-full" onClick={run} disabled={mode === "takim" && names.length < 4}>
              {mode === "takim" && names.length < 4 ? "Takım için en az 4 kişi" : "Çek"}
            </Button>
          </CardContent>
        </Card>
      ) : mode === "hediye" ? (
        <div className="grid gap-2">
          <p className="text-center text-sm text-muted-foreground">Herkes yalnızca kendi adına dokunsun.</p>
          {out.map(([n, to], i) => (
            <Button key={n} variant="outline" className="h-12 justify-between" onClick={() => setSecret(secret === i ? null : i)}>
              {n}
              {secret === i ? <b className="text-primary">{to} için alıyorsun</b> : <Eye className="h-4 w-4" />}
            </Button>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="space-y-3 p-6 text-center">
            <Art name={mode === "kazanan" ? "kupa" : "tokalasma"} className="mx-auto h-16 w-16" />
            {out.map((t, i) => (
              <p key={i} className="font-display text-xl font-bold">
                {mode === "takim" && <span className="block text-xs font-normal text-muted-foreground">{i + 1}. takım</span>}
                {t.join(", ")}
              </p>
            ))}
            <Button onClick={run}>
              <RotateCcw className="h-4 w-4" />
              Yeniden çek
            </Button>
          </CardContent>
        </Card>
      )}
    </GameShell>
  );
}
