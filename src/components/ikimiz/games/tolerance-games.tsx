"use client";

// Tepki oyunları sarmalayıcıları: RatingCompareGame motoruna hazır config verir.

import { Angry, Ghost, HeartCrack, Sparkles } from "lucide-react";
import { RatingCompareGame } from "./reaction-games";
import { MASUM_ITEMS, YAPAR_MISIN_ITEMS } from "@/lib/content/party-content";
import { ALDATMAK_ITEMS, KAC_KIZARSIN_ITEMS, SINIR_KRIZI_ITEMS, SINIR_KRIZI_PACKS, UTANIR_MISIN_ITEMS } from "@/lib/content/games-more";

const SINIR_OPTIONS = [
  { key: "takmam", label: "Takmam", sub: "Hiç sorun değil", value: 0, icon: Sparkles, className: "border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
  { key: "kavga", label: "Kavga çıkarırım", sub: "Masaya gelir, tartışırız", value: 50, icon: Angry, className: "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" },
  { key: "biterim", label: "Biterim", sub: "Kırmızı çizgim, affı yok", value: 100, icon: HeartCrack, className: "border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400" },
];

const SINIR_VERDICTS = [
  { min: 70, text: "Sertlik seviyesi yüksek: iyi ki konuşuyorsunuz." },
  { min: 40, text: "Orta sertlik: bazı konular pazarlıkla geçer." },
  { min: 0, text: "Sertlik düşük: ikiniz de esnek ve affedici." },
];

export function SinirKriziGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Sinir Krizi mi? Biter mi?",
        desc: "Duruma ne kadar dayanırsın? İkiniz de ayrı ayrı karar verin, farklı düştüğünüzde sohbet başlar.",
        intro: "Partnerin bunu yapsa...",
        options: SINIR_OPTIONS,
        items: SINIR_KRIZI_ITEMS,
        packs: SINIR_KRIZI_PACKS,
        artSame: "tokalasma",
        artDiff: "simsek",
        scoreLabel: "Sertlik skoru",
        verdicts: SINIR_VERDICTS,
      }}
    />
  );
}

export function KacKizarsinGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Kaç Kızarsın?",
        desc: "Partnerin bunu izinsiz yapsa, kızgınlık çubuğun kaçta? 0'dan 100'e gizlice puanlayın.",
        intro: "Partnerin seni bütünüyle incitmeden bunu yapar...",
        slider: { label: "Bu durum seni kaç kızartır?" },
        items: KAC_KIZARSIN_ITEMS,
        artSame: "yuz-kizgin",
        artDiff: "yuz-dusunen",
        scoreLabel: "Kızgınlık ortalaması",
        verdicts: [
          { min: 70, text: "Kızgınlık tavan: bu konuşulmalı, hatta tartışılmalı!" },
          { min: 40, text: "Orta kızgınlık: 'büyük olay değil ama hoş değil' kategorisi." },
          { min: 0, text: "Sakin sularda yüzüyorsunuz: kimse kırgınlık yaşamıyor." },
        ],
      }}
    />
  );
}

const UTANIR_OPTIONS = [
  { key: "takmam", label: "Takmam", sub: "Aşkım bir şey yapmış, doğaldır", value: 0, icon: Sparkles, className: "border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
  { key: "utanirim", label: "Utanırım", sub: "Yüzüm kızarır ama gülerek", value: 50, icon: Ghost, className: "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" },
  { key: "yerindibine", label: "Yerin dibine girerim", sub: "O an başka şehirde olmak isterim", value: 100, icon: HeartCrack, className: "border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400" },
];

const UTANIR_VERDICTS = [
  { min: 70, text: "Utanç seviyesi tavan: partnerin romantik jestlerini sansüre tabi tutuyor!" },
  { min: 40, text: "Orta utanç: bazı jestler kabul, bazıları 'lütfen hayır'." },
  { min: 0, text: "Utanç yok: partnerin her jesti gurur kaynağı!" },
];

export function UtanirmisinGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Utanır mısın?",
        desc: "Partnerin toplum içinde bunu yaparsa utanç çubuğun kaça fırlar? İkiniz de ayrı ayrı cevaplayın.",
        intro: "Partnerin toplum içinde bunu yapsa...",
        options: UTANIR_OPTIONS,
        items: UTANIR_MISIN_ITEMS,
        artSame: "yuz-utangac",
        artDiff: "yuz-kahkaha",
        scoreLabel: "Utanç skoru",
        verdicts: UTANIR_VERDICTS,
      }}
    />
  );
}

const ALDATMAK_OPTIONS = [
  { key: "aldatmak", label: "Aldatmak", sub: "Bu benim için sadakatsizlik", value: 100, icon: HeartCrack, className: "border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400" },
  { key: "degil", label: "Değil", sub: "Sorun değil, tartışılır", value: 0, icon: Sparkles, className: "border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
];

const ALDATMAK_VERDICTS = [
  { min: 70, text: "İkiniz de çok katısınız: mikro aldatma tanımınız dar." },
  { min: 40, text: "Orta katılık: bazı davranışlar sınırda, konuşulmalı." },
  { min: 0, text: "Esnek görünüm: mikro aldatma size göre küçük şeyler." },
];

export function AldatmakGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Aldatmak mı? Değil mi?",
        desc: "Mikro aldatma senaryoları: bu davranış sence aldatmak mı? İkiniz de ayrı ayrı karar verin.",
        intro: "Bu davranış senin için aldatmak mı?",
        options: ALDATMAK_OPTIONS,
        items: ALDATMAK_ITEMS,
        artSame: "tokalasma",
        artDiff: "terazi",
        scoreLabel: "Katılık skoru",
        verdicts: ALDATMAK_VERDICTS,
      }}
    />
  );
}
const YAPAR_OPTIONS = [
  { key: "yaparim", label: "Yaparım", sub: "Hiç düşünmeden", value: 100, icon: Sparkles, className: "border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
  { key: "belki", label: "Belki", sub: "İkna etmen gerekir", value: 50, icon: Ghost, className: "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" },
  { key: "yapmam", label: "Yapmam", sub: "Benden bekleme", value: 0, icon: HeartCrack, className: "border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400" },
];

export function YaparMisinGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Yapar mısın?",
        desc: "Aşk için nereye kadar? İkiniz de ayrı ayrı cevaplayın.",
        intro: "Dürüst ol...",
        options: YAPAR_OPTIONS,
        items: YAPAR_MISIN_ITEMS,
        artSame: "tokalasma",
        artDiff: "yuz-dusunen",
        scoreLabel: "Fedakârlık skoru",
        verdicts: [
          { min: 70, text: "Birbiriniz için dağları delersiniz." },
          { min: 40, text: "Seviyorsunuz ama sınırlarınız da belli." },
          { min: 0, text: "Önce kendi rahatınız. En azından dürüstsünüz." },
        ],
      }}
    />
  );
}

const MASUM_OPTIONS = [
  { key: "masum", label: "Masum", sub: "Kanka işte", value: 0, icon: Sparkles, className: "border-emerald-600/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400" },
  { key: "supheli", label: "Şüpheli", sub: "Bir gözüm üstünde", value: 50, icon: Ghost, className: "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" },
  { key: "degil", label: "Kanka değil", sub: "Burada başka bir şey var", value: 100, icon: HeartCrack, className: "border-rose-600/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400" },
];

export function MasumKankaGame({ onBack }: { onBack: () => void }) {
  return (
    <RatingCompareGame
      onBack={onBack}
      config={{
        title: "Masum Kanka mı?",
        desc: "Arkadaşlık nerede biter? Durumu gizlice puanlayın, sonra karşılaştırın.",
        intro: "Partnerinin bir arkadaşıyla...",
        options: MASUM_OPTIONS,
        items: MASUM_ITEMS,
        artSame: "tokalasma",
        artDiff: "goz",
        scoreLabel: "Şüphe skoru",
        verdicts: [
          { min: 70, text: "Kanka sınırınız çok net: mesafe şart." },
          { min: 40, text: "Kişiye göre değişir diyorsunuz." },
          { min: 0, text: "Güveniniz tam, arkadaşlığa alan var." },
        ],
      }}
    />
  );
}
