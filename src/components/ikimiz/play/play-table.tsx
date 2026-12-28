"use client";

// Masa: partnerle iki telefondan, aynı telefonda sırayla ya da bota karşı oynanır.

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Bot, Loader2, RotateCcw, Smartphone, Users, X } from "lucide-react";
import { Art } from "@/components/ikimiz/art/art";
import { GameShell, PassScreen } from "@/components/ikimiz/games/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import type { ArtName } from "@/lib/art/art";
import { openTable, playMove, type Table, tickTable } from "@/lib/play/runner";
import type { PlayState } from "@/lib/play/session";
import { type GameDef, Illegal, range, type Result } from "@/lib/play/types";
import { useIkimizStore } from "@/lib/store";

export interface BoardProps<V, M> {
  v: V;
  seat: number;
  names: string[];
  busy: boolean;
  send: (m: M) => void;
}

export type Mode = "online" | "bot" | "yerel";
const MODES: Record<Mode, { title: string; desc: string; icon: typeof Bot }> = {
  online: { title: "Partnerinle, iki telefondan", desc: "Masa açılınca partnerine haber gider", icon: Users },
  yerel: { title: "Aynı telefonda", desc: "Telefonu sırayla birbirinize verin", icon: Smartphone },
  bot: { title: "Bota karşı", desc: "Tek başına antrenman", icon: Bot },
};

export interface OptGroup {
  key: string;
  label: string;
  items: { id: string; title: string }[];
}

const BOT_NAMES = ["Bot Ada", "Bot Can"];

interface Props<V, M> {
  // Oyunların durum tipi masayı ilgilendirmez
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  def: GameDef<any, any, V>;
  art: ArtName;
  desc: string;
  rules: string[];
  modes: Mode[];
  opts?: OptGroup[];
  /** Aynı telefonda sıra değişince araya "telefonu geç" ekranı girer */
  secret?: boolean;
  onBack: () => void;
  board: (p: BoardProps<V, M>) => ReactNode;
}

export function PlayTable<V, M>({ def, art, desc, rules, modes, opts = [], secret = false, onBack, board }: Props<V, M>) {
  const { me, partnerName, couple } = useIkimizStore();
  const [mode, setMode] = useState<Mode | null>(null);
  const [choice, setChoice] = useState<Record<string, string>>(() => Object.fromEntries(opts.map((o) => [o.key, o.items[0].id])));
  const [open, setOpen] = useState(false);
  const hasPartner = !!couple?.partner;

  // Partner daha önce masa açtıysa doğrudan göster
  useEffect(() => {
    if (!modes.includes("online") || !hasPartner) return;
    let alive = true;
    api<{ play: PlayState | null }>(`/api/play?game=${def.id}`)
      .then((r) => alive && setOpen(!!r.play && !r.play.result))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [def.id, hasPartner, modes]);

  const shell = (children: ReactNode, back: () => void) => (
    <GameShell title={def.title} desc={mode ? undefined : desc} onBack={back}>
      {children}
    </GameShell>
  );

  if (mode === "online")
    return shell(<OnlineTable def={def} choice={choice} board={board} resume={open} onExit={() => setMode(null)} />, () => setMode(null));
  if (mode)
    return shell(<LocalTable key={mode} def={def} mode={mode} choice={choice} secret={secret} board={board} />, () => setMode(null));

  return shell(
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardContent className="flex items-center gap-4 p-5">
          <Art name={art} className="h-20 w-20" />
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
      {opts.map((o) => (
        <div key={o.key} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{o.label}</p>
          <div className="flex flex-wrap gap-2">
            {o.items.map((i) => (
              <button
                key={i.id}
                onClick={() => setChoice((c) => ({ ...c, [o.key]: i.id }))}
                aria-pressed={choice[o.key] === i.id}
                className={`rounded-full border px-3.5 py-2 text-sm transition-colors ${
                  choice[o.key] === i.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                {i.title}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="grid gap-3">
        {modes.map((k) => {
          const m = MODES[k];
          const off = k === "online" && !hasPartner;
          return (
            <button
              key={k}
              disabled={off}
              onClick={() => setMode(k)}
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors hover:border-primary/40 disabled:opacity-50 ${
                k === "online" && open ? "border-primary bg-primary/5" : "bg-card"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <m.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{k === "online" && open ? "Açık masaya otur" : m.title}</span>
                <span className="block text-xs text-muted-foreground">
                  {off ? "Partnerinle eşleşince açılır" : k === "online" && open ? `${partnerName()} ile oyununuz sürüyor` : m.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="sr-only">{me?.name}</p>
    </div>,
    onBack
  );
}

const seatNames = (def: GameDef, seat: number, me: string, other: string): string[] =>
  range(def.seats).map((i) => (i === seat ? me : i < 2 ? other : BOT_NAMES[i - 2]));

function Outcome({ result, seat, names, onAgain, busy }: { result: Result; seat: number | null; names: string[]; onAgain: () => void; busy: boolean }) {
  const draw = result.winners.length === 0;
  const won = seat !== null && result.winners.includes(seat);
  const title = draw ? "Berabere" : seat === null || !won ? `${result.winners.map((w) => names[w]).join(" ve ")} kazandı` : "Kazandın";
  return (
    <Card className="border-primary/40 bg-gradient-to-br from-primary/10 to-transparent">
      <CardContent className="flex flex-col items-center gap-2 p-5 text-center">
        <Art name={draw ? "tokalasma" : won || seat === null ? "kupa" : "yuz-ozleyen"} className="h-14 w-14" />
        <p className="font-display text-2xl font-bold">{title}</p>
        {result.text && <p className="text-sm text-muted-foreground">{result.text}</p>}
        <Button onClick={onAgain} disabled={busy} className="mt-1">
          <RotateCcw className="h-4 w-4" />
          Bir daha
        </Button>
      </CardContent>
    </Card>
  );
}

function OnlineTable<V, M>({ def, choice, board, resume, onExit }: {
  def: GameDef<unknown, unknown, V>;
  choice: Record<string, string>;
  board: Props<V, M>["board"];
  resume: boolean;
  onExit: () => void;
}) {
  const { toast } = useToast();
  const { me, partnerName } = useIkimizStore();
  const [play, setPlay] = useState<PlayState | null>(null);
  const [busy, setBusy] = useState(false);
  const [closed, setClosed] = useState(false);
  const latest = useRef<PlayState | null>(null);

  // Geç gelen eski cevap yeni durumun üzerine yazmasın
  const accept = useCallback((p: PlayState) => {
    const cur = latest.current;
    if (cur && cur.id === p.id && p.version < cur.version) return;
    latest.current = p;
    setPlay(p);
  }, []);

  const start = useCallback(async () => {
    setBusy(true);
    try {
      const r = await api<{ play: PlayState }>("/api/play", { method: "POST", body: JSON.stringify({ action: "ac", game: def.id, opts: choice }) });
      setClosed(false);
      accept(r.play);
    } catch (err) {
      toast({ title: "Masa açılamadı", description: err instanceof Error ? err.message : undefined, variant: "destructive" });
      onExit();
    } finally {
      setBusy(false);
    }
  }, [accept, choice, def.id, onExit, toast]);

  const started = useRef(false);
  useEffect(() => {
    let alive = true;
    const every = def.tick ? 400 : 1500;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      if (document.visibilityState === "visible") {
        try {
          const r = await api<{ play: PlayState | null }>(`/api/play?game=${def.id}`);
          if (!alive) return;
          if (r.play) accept(r.play);
          else if (latest.current) setClosed(true);
        } catch {
          // bağlantı dalgalanabilir; bir sonraki turda denenir
        }
      }
      if (alive) timer = setTimeout(poll, latest.current?.result ? 4000 : every);
    };
    void (async () => {
      if (!resume && !started.current) {
        started.current = true;
        await start();
      }
      if (alive) await poll();
    })();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // Masa bir kez açılır; ayar değişikliği yeni masa açmaz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  async function send(move: M) {
    if (!play || busy) return;
    setBusy(true);
    try {
      const r = await api<{ play: PlayState }>("/api/play", { method: "POST", body: JSON.stringify({ action: "hamle", game: def.id, id: play.id, move }) });
      accept(r.play);
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "Hamle gönderilemedi" });
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    await api(`/api/play?game=${def.id}`, { method: "DELETE" }).catch(() => {});
    onExit();
  }

  if (closed)
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-center">
          <p className="font-semibold">Masa kapandı</p>
          <Button onClick={onExit}>Oyuna dön</Button>
        </CardContent>
      </Card>
    );
  if (!play) return <Loader2 className="mx-auto my-16 h-6 w-6 animate-spin text-primary" aria-label="Yükleniyor" />;

  const names = seatNames(def as GameDef, play.seat, me?.name ?? "Sen", partnerName());
  return (
    <div className="space-y-4">
      {play.result && <Outcome result={play.result} seat={play.seat} names={names} onAgain={() => void start()} busy={busy} />}
      {board({ v: play.view as V, seat: play.seat, names, busy: busy || !!play.result, send: (m) => void send(m) })}
      <div className="flex justify-center">
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => void close()}>
          <X className="h-3.5 w-3.5" />
          Masayı kapat
        </Button>
      </div>
    </div>
  );
}

function LocalTable<V, M>({ def, mode, choice, secret, board }: {
  def: GameDef<unknown, unknown, V>;
  mode: "bot" | "yerel";
  choice: Record<string, string>;
  secret: boolean;
  board: Props<V, M>["board"];
}) {
  const { toast } = useToast();
  const { me, partnerName } = useIkimizStore();
  const bots = range(def.seats).slice(mode === "bot" ? 1 : 2);
  const fresh = () => openTable(def as GameDef, choice, bots, Math.random, Date.now());
  const [table, setTable] = useState<Table>(fresh);
  const [seat, setSeat] = useState(() => (mode === "yerel" ? (def.waiting(table.s)[0] ?? 0) : 0));
  const [ready, setReady] = useState(!secret || mode === "bot");

  useEffect(() => {
    if (!def.tick) return;
    const id = setInterval(() => setTable((t) => tickTable(def as GameDef, t, Math.random, Date.now())), 100);
    return () => clearInterval(id);
  }, [def]);

  const result = def.result(table.s);
  const names = mode === "bot" ? [me?.name ?? "Sen", ...(def.seats === 2 ? ["Bot"] : ["Bot Ege", ...BOT_NAMES])] : [me?.name ?? "Sen", partnerName(), ...BOT_NAMES];

  function send(m: M) {
    try {
      const next = playMove(def as GameDef, table, seat, m, Math.random, Date.now());
      setTable(next);
      const wait = def.waiting(next.s);
      if (mode === "yerel" && !def.result(next.s) && !wait.includes(seat) && wait.length) {
        setSeat(wait[0]);
        if (secret) setReady(false);
      }
    } catch (err) {
      if (!(err instanceof Illegal)) throw err;
      toast({ title: err.message });
    }
  }

  function again() {
    const t = fresh();
    setTable(t);
    setSeat(mode === "yerel" ? (def.waiting(t.s)[0] ?? 0) : 0);
    setReady(!secret || mode === "bot");
  }

  if (!ready && !result) return <PassScreen to={names[seat]} hint="Sıra onda. Karşı taraf ekrana bakmasın." onReady={() => setReady(true)} />;
  return (
    <div className="space-y-4">
      {result && <Outcome result={result} seat={mode === "bot" ? 0 : null} names={names} onAgain={again} busy={false} />}
      {mode === "yerel" && !secret && !result && <p className="text-center text-sm font-semibold text-primary">Sıra: {names[seat]}</p>}
      {board({ v: def.view(table.s, seat) as V, seat, names, busy: !!result, send })}
    </div>
  );
}
