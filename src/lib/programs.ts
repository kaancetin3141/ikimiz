import type { ChallengeDoneInfo } from "./app-types";
import type { Program } from "./content/programs";
import { dayKeyOf } from "./day";

export const programDayKey = (program: string, index: number) => `pr-${program}-${index + 1}`;

export interface ProgramDayState {
  key: string;
  mine: boolean;
  partner: boolean;
  /** "acik": yapılabilir, "yarin": önceki gün bugün bitti, "kilitli": önceki gün bitmedi */
  status: "acik" | "yarin" | "kilitli";
}

/** Bir gün, önceki günü ikiniz de bitirdikten sonraki takvim gününde açılır. */
export function programState(
  program: Program, dones: ChallengeDoneInfo[], myId: string, today: string
): { days: ProgramDayState[]; completed: number; finished: boolean; started: boolean } {
  let prev: { both: boolean; day: string } | null = null;
  let started = false;
  const days = program.days.map((_, i): ProgramDayState => {
    const key = programDayKey(program.key, i);
    const marks = dones.filter((d) => d.challengeKey === key);
    const mine = marks.some((d) => d.doneById === myId);
    const partner = marks.some((d) => d.doneById !== myId);
    if (marks.length) started = true;
    // İşaretlenmiş gün geri kilitlenmez: önceki gün geri alınsa da görülebilsin
    const status = !prev || marks.length || (prev.both && prev.day < today) ? "acik" : prev.both ? "yarin" : "kilitli";
    prev = {
      both: mine && partner,
      day: marks.map((d) => dayKeyOf(new Date(d.doneAt))).sort().at(-1) ?? "",
    };
    return { key, mine, partner, status };
  });
  const completed = days.filter((d) => d.mine && d.partner).length;
  return { days, completed, finished: completed === days.length, started };
}

/** "Bana en iyi gelen gün" seçimi de ChallengeDone'da durur: kişi başına tek anahtar, gün 0'dan sayılır. */
export const programPickKey = (program: string, index: number) => `pr-${program}-secim-${index + 1}`;

export interface ProgramSummary {
  first: string;
  last: string;
  /** İkinizin aynı takvim gününde işaretlediği gün sayısı */
  sameDay: number;
  myPick: number | null;
  /** Partnerin seçtiği belli olur ama hangisi olduğu ancak ikiniz de seçince açılır */
  partnerPicked: boolean;
  partnerPick: number | null;
}

/** Bitmiş programın ikinize birden gösterilen özeti; program bitmediyse null. */
export function programSummary(program: Program, dones: ChallengeDoneInfo[], myId: string): ProgramSummary | null {
  const marks = program.days.map((_, i) => dones.filter((d) => d.challengeKey === programDayKey(program.key, i)));
  if (!marks.every((m) => m.some((d) => d.doneById === myId) && m.some((d) => d.doneById !== myId))) return null;
  const dates = marks.map((m) => m.map((d) => dayKeyOf(new Date(d.doneAt))).sort());
  const all = dates.flat().sort();
  // Seçim değişirken eski kayıt bir an kalabilir: en son yazılan geçerlidir
  const pickOf = (mine: boolean): number | null => {
    const picks = dones
      .filter((d) => (d.doneById === myId) === mine)
      .map((d) => ({ i: program.days.findIndex((_, i) => programPickKey(program.key, i) === d.challengeKey), at: Date.parse(d.doneAt) }))
      .filter((d) => d.i >= 0)
      .sort((a, b) => b.at - a.at);
    return picks[0]?.i ?? null;
  };
  const myPick = pickOf(true);
  const partnerPick = pickOf(false);
  return {
    first: all[0],
    last: all[all.length - 1],
    sameDay: dates.filter((d) => d[0] === d[d.length - 1]).length,
    myPick,
    partnerPicked: partnerPick !== null,
    partnerPick: myPick === null ? null : partnerPick,
  };
}
