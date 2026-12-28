// "İkimiz" uygulaması statik içerik tip tanımları
// Tüm içerik bankaları bu tiplere uygun olarak yazılır.

import type { ArtName } from "@/lib/art/art";

export type Budget = "ucretsiz" | "ekonomik" | "orta" | "ozel";
export type Duration = "kisa" | "orta" | "uzun";
export type Place = "evde" | "disarida";

export type DateCategory =
  | "romantik"
  | "eglence"
  | "macera"
  | "sanat"
  | "yemek"
  | "doga"
  | "kulturel"
  | "gece";

export const DATE_CATEGORY_LABELS: Record<DateCategory, string> = {
  romantik: "Romantik",
  eglence: "Eğlence",
  macera: "Macera",
  sanat: "Sanat",
  yemek: "Yemek",
  doga: "Doğa",
  kulturel: "Kültürel",
  gece: "Gece Hayatı",
};

export const BUDGET_LABELS: Record<Budget, string> = {
  ucretsiz: "Ücretsiz",
  ekonomik: "Ekonomik",
  orta: "Orta",
  ozel: "Özel",
};

export const DURATION_LABELS: Record<Duration, string> = {
  kisa: "Kısa (~1 saat)",
  orta: "Orta (2-3 saat)",
  uzun: "Yarım gün+",
};

export const PLACE_LABELS: Record<Place, string> = {
  evde: "Evde",
  disarida: "Dışarıda",
};

// ---------- Date Önerileri ----------

export interface DateIdea {
  id: string; // "di-001" formatında benzersiz kimlik
  title: string;
  description: string; // 1-2 cümle, sıcak ve davetkâr ton
  category: DateCategory;
  budget: Budget;
  duration: Duration;
  place: Place;
}

// ---------- Aşk Sözleri ----------

export interface LoveQuote {
  id: string; // "q-001" formatında
  text: string;
  author: string; // gerçek şair/yazar veya "Anonim"
}

// ---------- Oyunlar ----------

// "Beni Tanı" testi: Bir partner kendi hakkında cevaplar, diğeri tahmin eder
export interface QuizQuestionDef {
  id: string; // "qz-001" formatında
  question: string; // "En sevdiğim yemek nedir?" gibi kendi hakkında soru
}

export type TruthDareLevel = "hafif" | "orta" | "cesur";
export const TRUTH_DARE_LEVEL_LABELS: Record<TruthDareLevel, string> = {
  hafif: "Hafif",
  orta: "Orta",
  cesur: "Cesur",
};

export interface TruthDareItem {
  id: string; // "td-001" formatında
  type: "dogruluk" | "cesaret";
  text: string;
  level: TruthDareLevel;
}

export interface WouldYouRatherItem {
  id: string; // "wr-001" formatında
  optionA: string;
  optionB: string;
}

export interface MostLikelyItem {
  id: string; // "ml-001" formatında
  text: string; // "İkimizden hangisi sabah alarmı 5 kez erteler?" gibi
}

// ---------- Date Point tarzı ek oyunlar ----------

// "Ok mu Nok mu?": İlişki sınırları; ikiniz ayrı ayrı ok/nok dersiniz
export type OkNokCategory = "sevgili" | "evlilik" | "cesur";

export const OKNOK_CATEGORY_LABELS: Record<OkNokCategory, { title: string; art: ArtName; desc: string }> = {
  sevgili: { title: "Sevgili", art: "cift", desc: "Sevgililer için kırmızı çizgiler" },
  evlilik: { title: "Evlilik", art: "yuzuk", desc: "Evlilikte affedilmeyecekler" },
  cesur: { title: "Cesur", art: "alev", desc: "Partnerinin geçmişine bakış" },
};

export interface OkNokItem {
  id: string; // "on-001" formatında
  category: OkNokCategory;
  text: string;
}

// "Hiç Olmadım": İtiraf kartları
export interface NeverEverItem {
  id: string; // "ne-001" formatında
  text: string;
}

// "Yasaklı Kelime": Anlat-kazan kartları
export interface TabooCard {
  id: string; // "tb-001" formatında
  word: string;
  forbidden: string[]; // Yasak kelimeler
}

// "Sessiz Sinema": Canlandırma kelimeleri
export type CharadesCategory = "film" | "dizi" | "hayvan" | "meslek" | "eylem";

export const CHARADES_CATEGORY_LABELS: Record<CharadesCategory, { title: string; art: ArtName }> = {
  film: { title: "Filmler", art: "klaket" },
  dizi: { title: "Diziler", art: "tv" },
  hayvan: { title: "Hayvanlar", art: "fil" },
  meslek: { title: "Meslekler", art: "steteskop" },
  eylem: { title: "Eylemler", art: "kosu" },
};

export interface CharadesItem {
  id: string; // "ch-001" formatında
  category: CharadesCategory;
  word: string;
}

// "O mu Bu mu?": 16 seçenekli turnuva
export interface TournamentCategory {
  id: string;
  title: string;
  art: ArtName;
  items: string[]; // 16 madde
}

// "Soru Desteleri": Sırayla çekilen kart desteleri
export interface QuestionDeck {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
  questions: string[];
}

// "10 Üzerinden 10 Ama?": İdeal + fedakârlık ikilemi
export interface TradeOffItem {
  id: string; // "to-001" formatında
  ideal: string;
  ama: string;
}

// "Asmaca": Kelime kategorileri
export interface HangmanCategory {
  id: string;
  title: string;
  art: ArtName;
  words: string[];
}

// ---------- Date Point ikinci dalga oyunlar ----------

// "Sinir Krizi mi? Biter mi?" / "Kaç Kızarsın?" / "Utanır mısın?" ortak tipler
export interface TolerancePackDef {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
}

export interface ToleranceItem {
  id: string;
  pack?: string;
  text: string;
}

// "Terleten Sorular" terletme puanı
export type SweatRating = "rahat" | "terledi" | "sirilsiklam";
export const SWEAT_RATING_LABELS: Record<SweatRating, { label: string; art: ArtName; value: number }> = {
  rahat: { label: "Rahatladım", art: "yuz-rahat", value: 0 },
  terledi: { label: "Terledi", art: "yuz-ter", value: 1 },
  sirilsiklam: { label: "Sırılsıklam", art: "damla", value: 2 },
};

// "5-4-3-2-1 Sevgili Challenge"
export interface ChallengeMode {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
  levels: string[]; // 5,4,3,2,1'e göre istekler
}

// "Çiz Bakalım" kelime kategorileri
export interface DrawCategory {
  id: string;
  title: string;
  art: ArtName;
  words: string[];
}

// "Tier List İkilisi" kategorileri
export interface TierCategory {
  id: string;
  title: string;
  art: ArtName;
  items: string[];
}

// "Cevabını Tahmin Et": hedef kişinin gerçek cevabını partneri tahmin eder
export interface GuessPackDef {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
}

export interface GuessQuestion {
  id: string;
  pack: string;
  question: string;
  options: string[]; // 4 şık
}

// "Bilgi Yarışması" soruları
export interface TriviaCategory {
  id: string;
  title: string;
  art: ArtName;
  questions: { q: string; options: string[]; answer: number }[]; // answer: options indeksi
}

// "Burç Uyumu"
export interface ZodiacSign {
  id: string;
  name: string;
  art: ArtName;
  element: "ates" | "toprak" | "hava" | "su";
  traits: string;
}

// "Erkeklerin/Kadınların Bilemeyeceği Şeyler"
export interface KnowledgeWorld {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
  items: string[];
}

// ---------- Şablonlar ----------

// Date planı şablonu: adım adım hazırlanmış bir buluşma planı
export interface DatePlanTemplate {
  id: string; // "tpl-001" formatında
  title: string;
  description: string;
  icon: string; // İzin verilen ikon adlarından biri (aşağıdaki whitelist)
  duration: string; // "2-3 saat" gibi
  budget: Budget;
  steps: { time: string; title: string; detail: string }[];
  checklist: string[]; // "Şunu hazırla:" maddeleri
  tip: string; // İlişki ipucu
}

// Sevgi notu şablonu: {es} yer tutucusu partnerin adıyla değiştirilir
export type NoteCategory = "sevgi" | "sabah" | "gece" | "ozur" | "tesekkur" | "ozel-gun";

export const NOTE_CATEGORY_LABELS: Record<NoteCategory, string> = {
  sevgi: "Sevgi Dolu",
  sabah: "Günaydın",
  gece: "İyi Geceler",
  ozur: "Özür",
  tesekkur: "Teşekkür",
  "ozel-gun": "Özel Gün",
};

export interface NoteTemplate {
  id: string; // "note-001" formatında
  title: string;
  category: NoteCategory;
  body: string; // {es} yer tutucusu içerebilir
}
