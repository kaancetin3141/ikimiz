// Konum & durum paylaşımı, sevgi sayaçları ve hava durumu içerikleri

export interface StatusCfg {
  key: string;
  label: string;
  emoji: string;
}

// Anlık durum seçenekleri ("Şu an ne yapıyorum?")
export const STATUSES: StatusCfg[] = [
  { key: "iste", label: "İşteyim", emoji: "💼" },
  { key: "evde", label: "Evdeyim", emoji: "🏠" },
  { key: "yolda", label: "Yoldayım", emoji: "🚗" },
  { key: "okul", label: "Okuldayım", emoji: "🎓" },
  { key: "spor", label: "Spordayım", emoji: "🏃" },
  { key: "kafede", label: "Kafedeyim", emoji: "☕" },
  { key: "alisveris", label: "Alışverişte", emoji: "🛍️" },
  { key: "sehirdisi", label: "Şehir dışındayım", emoji: "✈️" },
  { key: "uyuyor", label: "Uyuyorum", emoji: "😴" },
];

export function statusByKey(key: string): StatusCfg | undefined {
  return STATUSES.find((s) => s.key === key);
}

// ---------- Sevgi sayaçları ----------

export interface CounterCfg {
  kind: string;
  label: string;
  emoji: string;
  pressed: string; // Butona basıldığında toast metni
}

export const COUNTER_KINDS: CounterCfg[] = [
  { kind: "opucuk", label: "Öpücük", emoji: "😘", pressed: "Öpücük gönderildi!" },
  { kind: "sarilma", label: "Sarılma", emoji: "🫂", pressed: "Sarılma gönderildi!" },
  { kind: "ozlem", label: "Seni özledim", emoji: "🥺", pressed: "Özlemin iletildi!" },
];

export function counterByKind(kind: string): CounterCfg | undefined {
  return COUNTER_KINDS.find((c) => c.kind === kind);
}

// ---------- Hava durumu (Open-Meteo WMO kodları) ----------

export interface WeatherInfo {
  label: string;
  emoji: string;
}

export function weatherByCode(code: number): WeatherInfo {
  if (code === 0) return { label: "açık", emoji: "☀️" };
  if (code === 1 || code === 2) return { label: "parçalı bulutlu", emoji: "⛅" };
  if (code === 3) return { label: "kapalı", emoji: "☁️" };
  if (code === 45 || code === 48) return { label: "puslu", emoji: "🌫️" };
  if (code >= 51 && code <= 57) return { label: "çisentili", emoji: "🌦️" };
  if (code >= 61 && code <= 67) return { label: "yağmurlu", emoji: "🌧️" };
  if (code >= 71 && code <= 77) return { label: "karlı", emoji: "🌨️" };
  if (code >= 80 && code <= 82) return { label: "sağanaklı", emoji: "🌧️" };
  if (code === 85 || code === 86) return { label: "kar sağanağı", emoji: "🌨️" };
  if (code >= 95) return { label: "fırtınalı", emoji: "⛈️" };
  return { label: "değişken", emoji: "🌤️" };
}
