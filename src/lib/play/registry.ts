import { gemi } from "./gemi";
import { batak } from "./ihale";
import { kale } from "./kale";
import { kekle } from "./kekle";
import { king } from "./king";
import { muzayede } from "./muzayede";
import { okey } from "./okey";
import { domino } from "./domino";
import { pisti } from "./pisti";
import { seker } from "./seker";
import { dateOyunu, kacPara, secer } from "./tahmin";
import { tavla } from "./tavla";
import type { GameDef } from "./types";
import { isimSehir, itiraz } from "./yazi";

const ALL = [gemi, tavla, pisti, domino, okey, batak, king, seker, muzayede, kale, secer, dateOyunu, kacPara, kekle, itiraz, isimSehir];

// Oyunların durum ve hamle tipleri farklı; hamleler her oyunun kendi şemasıyla doğrulanır
export const PLAY_GAMES = Object.fromEntries(ALL.map((g) => [g.id, g as unknown as GameDef])) as Record<string, GameDef>;
