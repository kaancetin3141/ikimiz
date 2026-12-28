// Konum & durum paylaşımı, sevgi sayaçları ve hava durumu içerikleri

import type { ArtName } from "@/lib/art/art";

export interface StatusCfg {
  key: string;
  label: string;
  art: ArtName;
}

// Anlık durum seçenekleri ("Şu an ne yapıyorum?")
export const STATUSES: StatusCfg[] = [
  { key: "iste", label: "İşteyim", art: "canta" },
  { key: "evde", label: "Evdeyim", art: "ev" },
  { key: "yolda", label: "Yoldayım", art: "araba" },
  { key: "okul", label: "Okuldayım", art: "kep" },
  { key: "spor", label: "Spordayım", art: "kosu" },
  { key: "kafede", label: "Kafedeyim", art: "kahve" },
  { key: "alisveris", label: "Alışverişte", art: "alisveris" },
  { key: "sehirdisi", label: "Şehir dışındayım", art: "ucak" },
  { key: "uyuyor", label: "Uyuyorum", art: "yuz-yorgun" },
];

export function statusByKey(key: string): StatusCfg | undefined {
  return STATUSES.find((s) => s.key === key);
}

// ---------- Sevgi sayaçları ----------

export interface CounterCfg {
  kind: string;
  label: string;
  art: ArtName;
  pressed: string; // Butona basıldığında toast metni
}

export const COUNTER_KINDS: CounterCfg[] = [
  { kind: "opucuk", label: "Öpücük", art: "opucuk", pressed: "Öpücük gönderildi!" },
  { kind: "sarilma", label: "Sarılma", art: "sarilma", pressed: "Sarılma gönderildi!" },
  { kind: "ozlem", label: "Seni özledim", art: "yuz-ozleyen", pressed: "Özlemin iletildi!" },
];

export function counterByKind(kind: string): CounterCfg | undefined {
  return COUNTER_KINDS.find((c) => c.kind === kind);
}

// ---------- Hava durumu (Open-Meteo WMO kodları) ----------

export interface WeatherInfo {
  label: string;
  art: ArtName;
}

export function weatherByCode(code: number): WeatherInfo {
  if (code === 0) return { label: "açık", art: "gunes" };
  if (code === 1 || code === 2) return { label: "parçalı bulutlu", art: "parcali-bulut" };
  if (code === 3) return { label: "kapalı", art: "bulut" };
  if (code === 45 || code === 48) return { label: "puslu", art: "sis" };
  if (code >= 51 && code <= 57) return { label: "çisentili", art: "cise" };
  if (code >= 61 && code <= 67) return { label: "yağmurlu", art: "yagmur" };
  if (code >= 71 && code <= 77) return { label: "karlı", art: "kar" };
  if (code >= 80 && code <= 82) return { label: "sağanaklı", art: "yagmur" };
  if (code === 85 || code === 86) return { label: "kar sağanağı", art: "kar" };
  if (code >= 95) return { label: "fırtınalı", art: "firtina" };
  return { label: "değişken", art: "parcali-bulut" };
}
