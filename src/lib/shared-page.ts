import { z } from "zod";
import { sum } from "@/lib/play/types";

// Bağlantıyla paylaşılan sayfalar. Üye olmayan arkadaşlar da yazabildiği için
// içerik kısa, düz metindir; gizli kısımlar (dilek, not, cevap anahtarı) yalnızca `viewPage` ile süzülür.

const text = (max: number) => z.string().trim().min(1, "Boş bırakma").max(max);
export const pageSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("agac"), name: text(30), note: z.string().trim().max(140) }),
  z.object({ kind: z.literal("pasta"), name: text(30), note: z.string().trim().max(140), base: z.number().int().min(0).max(3), cream: z.number().int().min(0).max(4), top: z.number().int().min(0).max(4) }),
  z.object({ kind: z.literal("yil"), name: text(30), year: z.number().int().min(2020).max(2100) }),
  z.object({ kind: z.literal("enler"), title: text(60), people: z.array(text(20)).min(3, "En az 3 kişi").max(15), awards: z.array(text(60)).min(5, "En az 5 ödül").max(15) }).refine((d) => new Set(d.people).size === d.people.length, "Aynı isim iki kez yazılmış"),
  z.object({
    kind: z.literal("test"),
    title: text(60),
    questions: z.array(z.object({ q: text(160), o: z.array(text(60)).min(2).max(4), a: z.number().int().min(0).max(3) }).refine((q) => q.a < q.o.length, "Doğru cevabı seç")).min(3, "En az 3 soru").max(20),
  }),
]);
export type PageData = z.infer<typeof pageSchema>;
export type PageKind = PageData["kind"];

export const PAGE_DAYS: Record<PageKind, number> = { agac: 45, pasta: 30, yil: 30, enler: 14, test: 90 };
export const YEAR_TYPES = ["Fırtınalı bir deniz", "Güneşli bir pazar", "Lunapark treni", "Uzun bir yolculuk", "Sessiz bir roman", "Komedi filmi", "Yeni açan bahçe", "Gece yarısı partisi"];
export const YEAR_AWARDS = ["En çok gülen", "En çok çalışan", "En çok değişen", "En çok yanımda olan", "En çok uyuyan", "En cesur", "En dramatik", "En iyi sofra kuran"];
export const YEAR_MIN = 3;
export const ORNAMENTS = 10;

export const entrySchema = {
  agac: z.object({ icon: z.number().int().min(0).max(ORNAMENTS - 1), x: z.number().min(0).max(100), y: z.number().min(0).max(100), note: z.string().trim().max(140) }),
  pasta: z.object({ note: text(140) }),
  yil: z.object({ type: z.number().int().min(0).max(7), award: z.number().int().min(0).max(7), word: text(20), note: z.string().trim().max(200) }),
  enler: z.object({ votes: z.array(z.number().int().min(0)) }),
  test: z.object({ answers: z.array(z.number().int().min(0).max(3)) }),
};
export type EntryOf<K extends PageKind> = z.infer<(typeof entrySchema)[K]>;

export interface EntryRow {
  id: string;
  author: string;
  data: string;
}
export type PageView =
  | { kind: "agac"; name: string; note: string; items: { id: string; author: string; icon: number; x: number; y: number; note: string | null }[] }
  | { kind: "pasta"; name: string; note: string; base: number; cream: number; top: number; wishes: { id: string; author: string; note: string | null }[] }
  | { kind: "yil"; name: string; year: number; count: number; entries: (EntryOf<"yil"> & { id: string; author: string })[] | null }
  | { kind: "enler"; title: string; people: string[]; awards: string[]; voted: string[]; results: { award: string; winners: string[]; votes: number }[] | null }
  | { kind: "test"; title: string; questions: { q: string; o: string[] }[]; board: { author: string; score: number }[] };

export const quizScore = (d: Extract<PageData, { kind: "test" }>, a: number[]) => d.questions.filter((q, i) => q.a === a[i]).length;

export function viewPage(d: PageData, rows: EntryRow[], owner: boolean): PageView {
  const es = rows.map((r) => ({ id: r.id, author: r.author, d: JSON.parse(r.data) }));
  switch (d.kind) {
    case "agac":
      return { ...d, items: es.map((e) => ({ id: e.id, author: e.author, icon: e.d.icon, x: e.d.x, y: e.d.y, note: owner ? e.d.note : null })) };
    case "pasta":
      return { ...d, wishes: es.map((e) => ({ id: e.id, author: e.author, note: owner ? e.d.note : null })) };
    case "yil":
      // Kimin ne dediği tahmin edilemesin diye üç cevaptan önce sahibine de açılmaz
      return { ...d, count: es.length, entries: owner && es.length >= YEAR_MIN ? es.map((e) => ({ id: e.id, author: e.author, ...e.d })) : null };
    case "enler": {
      const all = es.length >= d.people.length;
      return {
        ...d,
        voted: es.map((e) => e.author),
        results: all
          ? d.awards.map((award, k) => {
              const n = d.people.map((_, p) => sum(es.map((e) => (e.d.votes[k] === p ? 1 : 0))));
              const votes = Math.max(...n);
              return { award, votes, winners: d.people.filter((_, p) => n[p] === votes) };
            })
          : null,
      };
    }
    case "test":
      return { kind: "test", title: d.title, questions: d.questions.map(({ q, o }) => ({ q, o })), board: es.map((e) => ({ author: e.author, score: quizScore(d, e.d.answers) })).sort((a, b) => b.score - a.score).slice(0, 50) };
  }
}
