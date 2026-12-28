import { randomInt } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import type { GameSession } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { PLAY_GAMES } from "@/lib/play/registry";
import { openTable, playMove, type Table, tickTable } from "@/lib/play/runner";
import type { PlayState, PlaySummary } from "@/lib/play/session";
import { type GameDef, Illegal, range } from "@/lib/play/types";
import { notifyPartner } from "@/lib/push";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSessionUser, type SessionUser } from "@/lib/session-user";

// Kart ve zar sunucuda, tahmin edilemeyen rastgelelikle dağıtılır
const rng = () => randomInt(2 ** 47) / 2 ** 47;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const gameOf = (id: unknown): GameDef | null => (typeof id === "string" && Object.hasOwn(PLAY_GAMES, id) ? PLAY_GAMES[id] : null);

// Partner masaya bakıyorsa bildirim gönderilmez: "oyun:kişi" → son bakış
const seenAt = new Map<string, number>();
const see = (g: GameSession, userId: string) => {
  if (seenAt.size > 5000) seenAt.clear();
  seenAt.set(`${g.id}:${userId}`, Date.now());
};

function present(def: GameDef, g: GameSession, t: Table, user: SessionUser): PlayState {
  const seat = g.hostId === user.id ? 0 : 1;
  return { id: g.id, version: g.version, seat, view: def.view(t.s, seat), waiting: def.waiting(t.s), result: def.result(t.s) };
}

/** Durumu yalnızca okunduğundan beri değişmediyse yazar */
async function save(g: GameSession, t: Table): Promise<GameSession | null> {
  const state = JSON.stringify(t);
  const { count } = await db.gameSession.updateMany({ where: { id: g.id, version: g.version }, data: { state, version: g.version + 1 } });
  return count ? { ...g, state, version: g.version + 1 } : null;
}

function nudge(def: GameDef, g: GameSession, t: Table, user: SessionUser, title: string) {
  const other = user.couple?.members.find((m) => m.id !== user.id);
  if (!other || def.tick) return;
  const seat = g.hostId === user.id ? 0 : 1;
  if (!def.waiting(t.s).includes(1 - seat) || Date.now() - (seenAt.get(`${g.id}:${other.id}`) ?? 0) < 20_000) return;
  notifyPartner(user, { title, body: `${def.title}: sıra sende.`, tag: `play-${def.id}`, view: "games" });
}

// GET: ?game=... masanın durumu; parametresiz açık masaların listesi
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId) return fail("Eşleşmen yok");

  const id = req.nextUrl.searchParams.get("game");
  if (id === null) {
    const rows = await db.gameSession.findMany({ where: { coupleId: user.coupleId }, orderBy: { updatedAt: "desc" } });
    const games = rows.flatMap((g): PlaySummary[] => {
      const def = gameOf(g.game);
      if (!def) return [];
      const { s } = JSON.parse(g.state) as Table;
      if (def.result(s)) return [];
      return [{ game: g.game, title: def.title, myTurn: def.waiting(s).includes(g.hostId === user.id ? 0 : 1), startedByMe: g.hostId === user.id }];
    });
    return NextResponse.json({ games });
  }

  const def = gameOf(id);
  if (!def) return fail("Böyle bir oyun yok", 404);
  const g = await db.gameSession.findUnique({ where: { coupleId_game: { coupleId: user.coupleId, game: id } } });
  if (!g) return NextResponse.json({ play: null });
  see(g, user.id);
  let t = JSON.parse(g.state) as Table;
  let row = g;
  if (def.tick && !def.result(t.s)) {
    const next = tickTable(def, t, rng, Date.now());
    const saved = await save(g, next);
    // Aynı anda partnerin isteği işlediyse onun yazdığı geçerlidir; bir sonraki istekte görünür
    if (saved) {
      row = saved;
      t = next;
    }
  }
  return NextResponse.json({ play: present(def, row, t, user) });
}

const postSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("ac"), game: z.string(), opts: z.record(z.string().max(20), z.string().max(40)).default({}) }),
  z.object({ action: z.literal("hamle"), game: z.string(), id: z.string(), move: z.unknown() }),
]);

// POST: yeni masa aç (varsa eskisinin yerine) ya da hamle yap
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId) return fail("Eşleşmen yok");
  if ((user.couple?.members.length ?? 0) < 2) return fail("Önce partnerinle eşleşmelisin");
  if (!checkRateLimit(`play:${user.id}`, 240, 60_000).allowed) return fail("Çok hızlısın, biraz bekle", 429);

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Geçersiz istek");
  const body = parsed.data;
  const def = gameOf(body.game);
  if (!def) return fail("Böyle bir oyun yok", 404);
  const where = { coupleId_game: { coupleId: user.coupleId, game: def.id } };

  if (body.action === "ac") {
    const t = openTable(def, body.opts, range(def.seats).slice(2), rng, Date.now());
    // Kimlik de yenilenir: eski masadan geç gelen hamle yeni oyuna işlenmez
    const [, g] = await db.$transaction([
      db.gameSession.deleteMany({ where: { coupleId: user.coupleId, game: def.id } }),
      db.gameSession.create({ data: { coupleId: user.coupleId, game: def.id, hostId: user.id, state: JSON.stringify(t) } }),
    ]);
    see(g, user.id);
    notifyPartner(user, { title: `${user.name} seni oyuna çağırıyor`, body: `${def.title} masası açık, gel oynayalım.`, tag: `play-${def.id}`, view: "games" });
    return NextResponse.json({ play: present(def, g, t, user) }, { status: 201 });
  }

  // Partner aynı anda hamle yaptıysa yeni durum üzerinde yeniden denenir
  for (let attempt = 0; attempt < 5; attempt++) {
    const g = await db.gameSession.findUnique({ where });
    if (!g || g.id !== body.id) return fail("Bu masa kapandı", 409);
    see(g, user.id);
    try {
      const t = playMove(def, JSON.parse(g.state) as Table, g.hostId === user.id ? 0 : 1, body.move, rng, Date.now());
      const saved = await save(g, t);
      if (!saved) continue;
      nudge(def, saved, t, user, `${user.name} oynadı`);
      return NextResponse.json({ play: present(def, saved, t, user) });
    } catch (err) {
      if (err instanceof Illegal) return fail(err.message);
      throw err;
    }
  }
  return fail("Hamle işlenemedi, tekrar dene", 409);
}

// DELETE: ?game=... masayı kapat
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return fail("Giriş yapılmadı", 401);
  if (!user.coupleId) return fail("Eşleşmen yok");
  const game = req.nextUrl.searchParams.get("game") ?? "";
  await db.gameSession.deleteMany({ where: { coupleId: user.coupleId, game } });
  return NextResponse.json({ ok: true });
}
