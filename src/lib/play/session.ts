import type { Result } from "./types";

/** /api/play cevabı: kişinin kendi gözünden masa */
export interface PlayState {
  id: string;
  version: number;
  seat: number;
  view: unknown;
  waiting: number[];
  result: Result | null;
}

export interface PlaySummary {
  game: string;
  title: string;
  myTurn: boolean;
  startedByMe: boolean;
}
