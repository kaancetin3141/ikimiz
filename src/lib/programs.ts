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
