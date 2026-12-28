import { z } from "zod";

// Partnere hazırlanan üç sürpriz. Partner yalnızca açtığı kısmı görür.

const photo = z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Geçersiz görsel").max(400_000, "Fotoğraf çok büyük");
const question = z
  .object({ q: z.string().trim().min(3, "Soru çok kısa").max(160), o: z.array(z.string().trim().min(1).max(60)).min(2).max(4), a: z.number().int().min(0) })
  .refine((x) => x.a < x.o.length, "Doğru cevabı seç");

export const surpriseSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("kavanoz"), notes: z.array(z.string().trim().min(1, "Boş not olmasın").max(300)).refine((n) => [7, 14, 30].includes(n.length), "7, 14 ya da 30 not olmalı") }),
  z.object({ kind: z.literal("kedi"), questions: z.array(question).length(10, "On soru gerekiyor") }),
  z.object({ kind: z.literal("hatira"), items: z.array(z.object({ photo, q: question, note: z.string().trim().max(200) })).min(3, "En az üç fotoğraf ekle").max(10) }),
]);
export type SurpriseData = z.infer<typeof surpriseSchema>;
export const CAT_GOAL = 8;

export interface SurpriseRow {
  id: string;
  fromId: string;
  kind: string;
  data: string;
  progress: string;
  startKey: string;
}
export type SurpriseView =
  | { id: string; mine: boolean; kind: "kavanoz"; total: number; opened: { day: string; text: string }[]; today: boolean; done: boolean }
  | { id: string; mine: boolean; kind: "kedi"; total: number; questions: { q: string; o: string[] }[]; answers: { pick: number; right: number }[]; score: number; done: boolean }
  | { id: string; mine: boolean; kind: "hatira"; total: number; current: { photo: string; q: string; o: string[] } | null; answers: { pick: number; right: number; photo: string; note: string }[]; score: number; done: boolean };

/** `light`: listede fotoğraflar gönderilmez */
export function viewSurprise(row: SurpriseRow, userId: string, today: string, light = false): SurpriseView {
  const data = JSON.parse(row.data) as SurpriseData;
  const mine = row.fromId === userId;
  const base = { id: row.id, mine };
  if (data.kind === "kavanoz") {
    const opened = JSON.parse(row.progress) as string[]; // açılan günler
    return {
      ...base, kind: "kavanoz", total: data.notes.length,
      opened: opened.map((day, i) => ({ day, text: data.notes[i] })),
      today: !opened.includes(today) && opened.length < data.notes.length && today >= row.startKey,
      done: opened.length >= data.notes.length,
    };
  }
  const picks = JSON.parse(row.progress) as number[];
  const qs = data.kind === "kedi" ? data.questions : data.items.map((x) => x.q);
  const answers = picks.map((pick, i) => ({ pick, right: qs[i].a }));
  const common = { total: qs.length, score: answers.filter((x) => x.pick === x.right).length, done: picks.length >= qs.length };
  if (data.kind === "kedi")
    return { ...base, ...common, kind: "kedi", answers, questions: (mine ? qs : qs.slice(0, picks.length + 1)).map(({ q, o }) => ({ q, o })) };
  const next = data.items[picks.length];
  return {
    ...base, ...common, kind: "hatira",
    current: next && !mine ? { photo: light ? "" : next.photo, q: next.q.q, o: next.q.o } : null,
    // Not yalnızca doğru cevapta açılır; hazırlayan hepsini görür
    answers: answers.map((x, i) => ({ ...x, photo: light ? "" : data.items[i].photo, note: mine || x.pick === x.right ? data.items[i].note : "" })),
  };
}

/** Partnerin hamlesi: kavanozda bugünün notu, testlerde sıradaki cevap. Olmazsa null. */
export function stepSurprise(row: SurpriseRow, today: string, step: number, pick: number | null): string | null {
  const data = JSON.parse(row.data) as SurpriseData;
  const progress = JSON.parse(row.progress) as (string | number)[];
  if (data.kind === "kavanoz") {
    if (progress.includes(today) || progress.length >= data.notes.length || today < row.startKey) return null;
    return JSON.stringify([...progress, today]);
  }
  const q = data.kind === "kedi" ? data.questions[progress.length] : data.items[progress.length]?.q;
  // Aynı cevap iki kez gönderilirse sonraki soruya yazılmasın
  if (!q || step !== progress.length || pick === null || pick >= q.o.length) return null;
  return JSON.stringify([...progress, pick]);
}
