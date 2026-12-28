// Ortak takvim: farklı bölümlerdeki tarihli kayıtları gün anahtarına (YYYY-MM-DD) toplar.
import { shiftDay } from "@/lib/day";
import type { CalendarEventData, DayItem, DoneDateInfo, MeetingData, MemoryItem } from "@/lib/app-types";

export type CalendarKind = "ozel" | "bulusma" | "plan" | "date" | "ani";

export interface CalendarEntry {
  key: string;
  kind: CalendarKind;
  title: string;
  time: string | null;
  note: string | null;
  /** Yalnızca takvimden eklenen planlarda dolu: silinebilir */
  eventId?: string;
  weekly?: boolean;
}

export interface CalendarSources {
  events: CalendarEventData[];
  days: DayItem[];
  meeting: MeetingData | null;
  doneDates: DoneDateInfo[];
  memories: MemoryItem[];
  dateTitle: (ideaId: string) => string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Cihazın kendi saatine göre gün anahtarı */
export const localKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Ayın pazartesiyle başlayan tam haftaları; month 0-11 */
export function monthGrid(year: number, month: number): string[] {
  const first = `${year}-${pad(month + 1)}-01`;
  const lead = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const start = shiftDay(first, -lead);
  return Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => shiftDay(start, i));
}

/** from ve to dahil, aralıktaki kayıtlar: gün -> saatsizler önce, sonra saat sırası */
export function entriesByDay(src: CalendarSources, from: string, to: string): Map<string, CalendarEntry[]> {
  const map = new Map<string, CalendarEntry[]>();
  const add = (day: string, entry: CalendarEntry) => {
    if (day < from || day > to) return;
    const list = map.get(day);
    if (list) list.push(entry);
    else map.set(day, [entry]);
  };

  for (const d of src.days) {
    const base = new Date(d.date);
    const entry = { key: `gun-${d.id}`, kind: "ozel" as const, title: d.title, time: null, note: d.note };
    if (!d.repeats) {
      add(localKey(base), entry);
      continue;
    }
    for (let y = Math.max(Number(from.slice(0, 4)), base.getFullYear()); y <= Number(to.slice(0, 4)); y++) {
      add(localKey(new Date(y, base.getMonth(), base.getDate(), 12)), entry);
    }
  }

  if (src.meeting) {
    const at = new Date(src.meeting.meetingAt);
    add(localKey(at), {
      key: `bulusma-${src.meeting.id}`,
      kind: "bulusma",
      title: src.meeting.title,
      time: localTime(at),
      note: src.meeting.note,
    });
  }

  for (const e of src.events) {
    const entry = {
      key: `plan-${e.id}`,
      kind: "plan" as const,
      title: e.title,
      time: e.time,
      note: e.note,
      eventId: e.id,
      weekly: e.weekly,
    };
    if (!e.weekly) {
      add(e.dayKey, entry);
      continue;
    }
    let day = e.dayKey;
    if (day < from) {
      const gap = Math.round((Date.parse(from) - Date.parse(day)) / 86400000);
      day = shiftDay(day, Math.ceil(gap / 7) * 7);
    }
    for (; day <= to; day = shiftDay(day, 7)) add(day, entry);
  }

  for (const d of src.doneDates) {
    add(localKey(new Date(d.doneAt)), {
      key: `date-${d.ideaId}`,
      kind: "date",
      title: src.dateTitle(d.ideaId),
      time: null,
      note: d.note,
    });
  }

  for (const m of src.memories) {
    add(localKey(new Date(m.happenedAt)), { key: `ani-${m.id}`, kind: "ani", title: m.title, time: null, note: m.note });
  }

  for (const list of map.values()) list.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  return map;
}
