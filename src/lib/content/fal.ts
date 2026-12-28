import type { ArtName } from "@/lib/art/art";
import { rngOf } from "@/lib/seed";
import { range, shuffled } from "@/lib/play/types";

// Tarot, rüya, kader matrisi ve burçlar: eğlence içindir, metinler İkimiz için yazıldı.

// ---------- Tarot ----------

export interface TarotCard {
  id: number;
  name: string;
  art: ArtName | null;
  suit: number | null; // 0 değnek, 1 kupa, 2 kılıç, 3 tılsım
  rank: number; // büyük arkana numarası ya da 1-14
  up: string;
  down: string;
  love: string;
}

const MAJOR: [string, ArtName, string, string, string][] = [
  ["Deli", "kep", "Yeni bir yol açılıyor; bilmeden de adım atabilirsin.", "Acele bir karar seni yorabilir, önce bak sonra atla.", "Aranıza oyun ve merak geri geliyor."],
  ["Büyücü", "parilti", "Elindekilerle istediğini kurabilirsin.", "Yeteneğin var ama dağınık; tek işe odaklan.", "Söylemek istediğini bugün söyle, doğru kelimeleri bulursun."],
  ["Azize", "gunes", "Cevabı içinde biliyorsun, biraz sessiz kal.", "Sezgini duymazdan geliyorsun.", "Söylenmeyen bir duygu var; nazikçe sor."],
  ["İmparatoriçe", "gul", "Bereket ve şefkat dönemi, emeğin büyüyor.", "Herkese yetişirken kendini unutma.", "Sevgi bol, dokunuş ve ilgi iyi geliyor."],
  ["İmparator", "tac", "Düzen kurarsan işler yerine oturur.", "Her şeyi kontrol etmeye çalışmak seni yoruyor.", "Güven, tutulan sözlerle büyüyor."],
  ["Aziz", "sutun", "Deneyimli birinin sözü işine yarar.", "Alışılmış yol sana dar gelebilir.", "Ailelerle ilgili bir konu gündeme gelebilir."],
  ["Âşıklar", "kalpler", "Kalbinle seçtiğin yol doğru yol.", "İki istek arasında kaldın, önceliğini yaz.", "Bağınız güçleniyor, birlikte bir karar vakti."],
  ["Savaş Arabası", "kosu", "Kararlılıkla engeli aşıyorsun.", "Yönün belli değilken hızlanma.", "İkiniz aynı yöne çekerseniz çok yol alırsınız."],
  ["Güç", "kedi-ozgur", "Yumuşak durarak kazanırsın.", "Kendine sert davranıyorsun.", "Sabırla dinlemek, haklı çıkmaktan güçlü."],
  ["Ermiş", "pusula", "Biraz yalnızlık sana yön gösterir.", "Fazla uzaklaştın, birini ara.", "Ona alan tanı, geri geldiğinde daha yakın olursunuz."],
  ["Kader Çarkı", "zar", "Şansın dönüyor, fırsata hazır ol.", "Aynı döngüye girdin; küçük bir şeyi değiştir.", "Beklenmedik bir gelişme sizi yakınlaştırır."],
  ["Adalet", "terazi", "Ne ektiysen onu biçiyorsun, dengeli kal.", "Bir konuda kendine karşı dürüst olman gerek.", "Eşit emek, eşit huzur. İş bölümünü konuşun."],
  ["Asılan Adam", "yuz-rahat", "Duraklamak kayıp değil, başka açıdan bak.", "Gereksiz bekliyorsun.", "Onun gözünden bakmayı dene."],
  ["Ölüm", "filiz", "Bir dönem bitiyor, yenisi filizleniyor.", "Bitmiş bir şeye tutunuyorsun.", "Eski bir alışkanlığı birlikte geride bırakın."],
  ["Denge", "icecek", "Ölçülü davranınca her şey akıyor.", "Aşırıya kaçtığın bir konu var.", "Farklılıklarınız güzel karışıyor."],
  ["Şeytan", "seytan", "Seni bağlayan alışkanlığı fark et.", "Zincir gevşiyor, bırakmak kolaylaştı.", "Tutku yüksek; kıskançlığa dikkat."],
  ["Kule", "simsek", "Ani bir değişim yer açıyor.", "Ertelediğin konuşma kendini hatırlatıyor.", "Sarsıntıdan sonra açık konuşmak iyileştirir."],
  ["Yıldız", "yildiz", "Umut geri geliyor, yolun aydınlık.", "Kendine inancını tazele.", "Birlikte hayal kurmak için güzel zaman."],
  ["Ay", "goz", "Her şey göründüğü gibi olmayabilir, bekle.", "Sis dağılıyor, gerçek ortaya çıkıyor.", "Tahmin etme, sor."],
  ["Güneş", "gunes", "Neşe, sağlık ve açıklık.", "Mutluluk var ama fark etmiyorsun.", "Kahkaha bol, birlikte dışarı çıkın."],
  ["Mahkeme", "konusma", "Bir çağrı alıyorsun; geçmişi bağışla ve kalk.", "Kendini fazla yargılıyorsun.", "Yarım kalan bir konu tatlıya bağlanıyor."],
  ["Dünya", "dunya", "Bir halka tamamlanıyor, kutla.", "Son adım kaldı, bırakma.", "Yeni bir ortak hedef sizi bekliyor."],
];
export const SUIT_NAMES = ["Değnek", "Kupa", "Kılıç", "Tılsım"];
const SUIT_THEME = ["enerjin ve isteğin", "duyguların ve ilişkilerin", "düşüncelerin ve sözlerin", "işin, paran ve düzenin"];
const SUIT_LOVE = ["Tutku ve hareket artıyor.", "Duygular yüzeye çıkıyor.", "Açık bir konuşma gerekiyor.", "Birlikte kurduğunuz düzen önem kazanıyor."];
const RANK: [string, string, string][] = [
  ["Ası", "yeni bir başlangıç", "geciken bir başlangıç"], ["İkilisi", "bir seçim ya da ortaklık", "kararsızlık"], ["Üçlüsü", "büyüme ve paylaşma", "dağılan ilgi"], ["Dörtlüsü", "duraklama ve sağlamlık", "yerinde sayma"], ["Beşlisi", "bir zorluk ve ondan öğrenilen ders", "zorluğun geride kalışı"], ["Altılısı", "rahatlama ve destek", "eskide takılı kalma"], ["Yedilisi", "sabır ve değerlendirme", "şüphe"], ["Sekizlisi", "hız ve ustalaşma", "fazla yüklenme"], ["Dokuzlusu", "emeğin karşılığına yaklaşma", "gereksiz kaygı"], ["Onlusu", "bir dönemin tamamlanışı", "taşınan ağır yük"], ["Prensi", "merak ve iyi bir haber", "acemi bir heves"], ["Şövalyesi", "harekete geçme", "acelecilik"], ["Kraliçesi", "anlayış ve olgunluk", "kendini ihmal"], ["Kralı", "deneyim ve liderlik", "katı tutum"],
];

export const TAROT: TarotCard[] = [
  ...MAJOR.map(([name, art, up, down, love], id): TarotCard => ({ id, name, art, suit: null, rank: id, up, down, love })),
  ...range(4).flatMap((suit) =>
    RANK.map(([r, up, down], k): TarotCard => ({
      id: 22 + suit * 14 + k,
      name: `${SUIT_NAMES[suit]} ${r}`,
      art: null,
      suit,
      rank: k + 1,
      up: `Konu ${SUIT_THEME[suit]}. Bu kart ${up} anlatır.`,
      down: `Konu ${SUIT_THEME[suit]}. Ters gelince ${down} gösterir.`,
      love: `${SUIT_LOVE[suit]} Aranızda ${up} öne çıkabilir.`,
    }))
  ),
];
export const SPREADS = [
  { id: "gun", title: "Günün kartı", slots: ["Bugün"], daily: true },
  { id: "uc", title: "Üç kart", slots: ["Geçmiş", "Bugün", "Yakın gelecek"], daily: false },
  { id: "ask", title: "Aşk açılımı", slots: ["Sen", "O", "Aranızdaki bağ", "Dikkat", "Yol"], daily: false },
];
export const drawTarot = (n: number, rng: () => number) => shuffled(TAROT, rng).slice(0, n).map((card) => ({ card, reversed: rng() < 0.35 }));
export const dailyTarot = (who: string, day: string) => drawTarot(1, rngOf(`tarot-${who}-${day}`));

// ---------- Rüya yorumları ----------

export const DREAMS: { key: string; words: string; text: string }[] = [
  { key: "Ağaç", words: "orman dal yaprak", text: "Köklerin ve ailen. Yeşil ağaç güç, kuru ağaç dinlenme ihtiyacı olarak yorumlanır." },
  { key: "Ağlamak", words: "gözyaşı üzülmek", text: "İçinde biriken bir şey boşalıyor. Halk arasında sevinçli habere yorulur." },
  { key: "Altın", words: "takı bilezik para", text: "Değer gördüğün ya da değer vermek istediğin bir konu var." },
  { key: "Anahtar", words: "kilit kapı", text: "Çözümü elinde. Beklediğin bir cevap yaklaşıyor olabilir." },
  { key: "Araba", words: "sürmek yol kaza", text: "Hayatının direksiyonu. Kim sürüyordu? Kontrolün kimde olduğunu düşündürür." },
  { key: "Arı", words: "bal kovan", text: "Emek ve bereket. Çalışmanın karşılığını alacağına yorulur." },
  { key: "Asansör", words: "yükselmek inmek", text: "Hızlı bir yükselme isteği ya da ondan duyduğun kaygı." },
  { key: "Ateş", words: "yangın alev", text: "Güçlü bir duygu: tutku ya da öfke. Sönen ateş rahatlama sayılır." },
  { key: "Ayakkabı", words: "terlik çizme", text: "Atacağın adım. Yeni ayakkabı yeni bir yola, dar olan seni sıkan bir duruma yorulur." },
  { key: "Ay ve yıldız", words: "gökyüzü gece", text: "Umut ve ilham. Uzaktan sevdiğin biri aklında olabilir." },
  { key: "Balık", words: "deniz olta", text: "Kısmet ve bolluk. Elinden kaçan balık, ertelenen bir fırsatı anlatır." },
  { key: "Bebek", words: "çocuk doğum hamile", text: "Yeni bir başlangıç ya da ilgilenmen gereken bir fikir." },
  { key: "Çiçek", words: "gül papatya", text: "Sevgi ve takdir. Solmuş çiçek ilgi bekleyen bir ilişkiyi düşündürür." },
  { key: "Deniz", words: "dalga yüzmek okyanus", text: "Duyguların. Sakin deniz huzura, dalgalı deniz karışık bir döneme yorulur." },
  { key: "Diş dökülmesi", words: "diş", text: "Kontrolü kaybetme ya da görünüşle ilgili kaygı. Çok yaygın bir rüyadır." },
  { key: "Düğün", words: "gelin damat evlenmek", text: "Büyük bir söz ya da hayatında bir birleşme. Kaygı da sevinç de olabilir." },
  { key: "Düşmek", words: "uçurum boşluk", text: "Desteksiz hissettiğin bir konu var. Birinden yardım istemek iyi gelir." },
  { key: "Ekmek", words: "hamur fırın", text: "Güven ve geçim. Paylaşılan ekmek dostluğa yorulur." },
  { key: "Eski sevgili", words: "ayrılık eski", text: "Çoğu zaman o kişiyle değil, o günkü seninle ilgilidir. Kapanmamış bir duygu olabilir." },
  { key: "Ev", words: "oda bina taşınmak", text: "Kendin. Yeni odalar keşfetmediğin yanlarını gösterir." },
  { key: "Fare", words: "sıçan", text: "Küçük ama kafana takılan bir dert." },
  { key: "Geç kalmak", words: "yetişmek otobüs", text: "Kaçırma korkusu. Takvimini hafifletmen gerekiyor olabilir." },
  { key: "Göl", words: "su durgun", text: "Dingin bir döneme ya da içine attığın düşüncelere yorulur." },
  { key: "Hastane", words: "doktor hasta", text: "Dinlenme ve iyileşme isteği." },
  { key: "Kar", words: "kış beyaz buz", text: "Temiz bir sayfa. Üşüyorsan sıcaklık beklediğin biri var." },
  { key: "Kaybolmak", words: "yol bulamamak", text: "Bir karar öncesi yönünü arıyorsun." },
  { key: "Kedi", words: "yavru kedi", text: "Bağımsızlık ve sezgi. Tırmalayan kedi, sınırı aşan birini anlatır." },
  { key: "Kelebek", words: "kanat", text: "Dönüşüm. Güzel bir değişimin eşiğindesin." },
  { key: "Kovalanmak", words: "kaçmak koşmak", text: "Yüzleşmekten kaçtığın bir konu var. Durup bakınca küçülür." },
  { key: "Köpek", words: "havlamak ısırmak", text: "Sadakat ve dostluk. Saldıran köpek, güvenin sarsıldığı bir ilişkiye yorulur." },
  { key: "Köprü", words: "geçmek nehir", text: "Bir dönemden ötekine geçiş." },
  { key: "Kuş", words: "uçmak kanat güvercin", text: "Haber ve özgürlük." },
  { key: "Mektup", words: "mesaj haber zarf", text: "Beklediğin ya da söylemek istediğin bir söz." },
  { key: "Merdiven", words: "çıkmak basamak", text: "Adım adım ilerleme. İnmek, geçmişe dönüp bakmaktır." },
  { key: "Örümcek", words: "ağ", text: "Sabırla kurduğun bir plan ya da seni saran bir endişe." },
  { key: "Ölüm", words: "ölmek cenaze", text: "Bir şeyin bitip yenisinin başlaması. Halk arasında uzun ömre yorulur." },
  { key: "Sınav", words: "okul kağıt soru", text: "Değerlendirilme kaygısı. Hazır olduğundan daha hazırsın." },
  { key: "Su", words: "içmek çeşme", text: "Arınma ve ferahlık. Bulanık su kafa karışıklığına yorulur." },
  { key: "Telefon", words: "aramak konuşmak", text: "Ulaşmak istediğin biri var. Belki bugün sen ararsın." },
  { key: "Uçmak", words: "gökyüzü yükselmek", text: "Özgürleşme isteği ve güven." },
  { key: "Yağmur", words: "ıslanmak bulut", text: "Bereket ve rahatlama." },
  { key: "Yılan", words: "sokmak zehir", text: "Gizli bir kaygı ya da yenilenme. Yılan derisini değiştirdiği için ikisi de olabilir." },
  { key: "Yüzük", words: "nişan parmak", text: "Bağlılık. Kaybolan yüzük, ilişkide ilgi isteyen bir noktayı gösterir." },
];

// ---------- Kader matrisi ----------

export const reduce22 = (n: number): number => {
  while (n > 22) n = String(n).split("").reduce((a, d) => a + Number(d), 0);
  return n;
};
/** Doğum tarihinden sekiz köşe ve merkez (tarih: YYYY-AA-GG) */
export function destiny(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const a = reduce22(d);
  const b = m;
  const c = reduce22(String(y).split("").reduce((s, x) => s + Number(x), 0));
  const e = reduce22(a + b + c);
  return { a, b, c, d: e, center: reduce22(a + b + c + e), ab: reduce22(a + b), bc: reduce22(b + c), cd: reduce22(c + e), da: reduce22(e + a) };
}
export type Destiny = ReturnType<typeof destiny>;
export const DESTINY_POINTS: { key: keyof Destiny; title: string; desc: string }[] = [
  { key: "a", title: "Dış dünyan", desc: "İnsanların sende ilk gördüğü" },
  { key: "b", title: "Yeteneğin", desc: "Doğuştan getirdiğin güç" },
  { key: "c", title: "Maddi hayatın", desc: "Para ve emekle ilişkin" },
  { key: "d", title: "Dersin", desc: "Hayatın sana öğrettiği" },
  { key: "center", title: "Merkezin", desc: "Kendin olduğunda ortaya çıkan" },
  { key: "ab", title: "Aileden gelen", desc: "Köklerinden taşıdığın" },
  { key: "cd", title: "Aşk çizgin", desc: "İlişkide aradığın" },
];
/** 1-22 arası sayıların anlamı; 22 Deli kartıdır */
export const ENERGY: string[] = [
  "Başlatan: fikri işe çevirirsin, sabırsızlığa dikkat.", "Sezgisel: söylenmeyeni duyarsın, sessizliğe ihtiyacın var.", "Besleyen: üretken ve şefkatlisin, kendine de bak.", "Kuran: düzen ve güven verirsin, kontrolü paylaşmayı öğren.", "Öğreten: bildiğini aktarırsın, başka görüşe de yer aç.", "Seven: güzellik ve ilişki arar, seçim yapmakta zorlanırsın.", "İlerleyen: hedefe odaklısın, durup nefes almayı unutma.", "Dengeleyen: adalet senin için kırmızı çizgi.", "Bilge: derin düşünürsün, içine fazla kapanma.", "Akışta: şansın hareket ettikçe açılır.", "Güçlü: dayanıklısın, yumuşaklığın da güçtür.", "Farklı bakan: herkesin görmediğini görürsün, fedakârlığı ölçülü tut.", "Dönüşen: bitirip yeniden başlayabilirsin.", "Uyumlu: karşıtları birleştirirsin, sabrın sanattır.", "Çekici: isteğin güçlü, alışkanlıkların seni yönetmesin.", "Uyandıran: eskiyi yıkıp sağlamını kurarsın.", "Işıldayan: umut verirsin, görünmekten çekinme.", "Hayal kuran: hayal gücün geniş, korkuya inanmadan önce kontrol et.", "Aydınlatan: neşen bulaşıcı, kibre dikkat.", "Yenileyen: aileni ve geçmişini iyileştirirsin.", "Birleştiren: farklı insanları bir araya getirirsin.", "Özgür: kendi yolunu çizersin, söz verdiğinde kalmayı da bil.",
];
export const arcanaOf = (n: number) => TAROT[n % 22];
export const coupleDestiny = (x: Destiny, y: Destiny): Destiny => Object.fromEntries(Object.keys(x).map((k) => [k, reduce22(x[k as keyof Destiny] + y[k as keyof Destiny])])) as Destiny;

// ---------- 2027 yılı burç yorumları ----------

export const YEAR_2027: Record<string, { genel: string; ask: string; is: string; oneri: string }> = {
  koc: { genel: "Tek başına koştuğun işleri ekiple yapmayı deneyeceğin bir yıl.", ask: "Hızlı kararlar yerine uzun sohbetler ilişkini büyütür.", is: "Başladığın bir işi bitirmek yenisinden çok kazandırır.", oneri: "Her ay bir yarım işi kapat." },
  boga: { genel: "Rahatını bozmadan yenilenmenin yolunu arayacaksın.", ask: "Küçük alışkanlıklar, büyük jestlerden çok işe yarar.", is: "Birikim ve düzen öne çıkıyor; ani harcamayı ertele.", oneri: "Yılda bir kez hiç bilmediğin bir yere git." },
  ikizler: { genel: "Merakın seni yeni insanlara götürecek; dağılmamak asıl mesele.", ask: "Söylediğin kadar dinlediğinde aranız ısınır.", is: "Yazmak, anlatmak, öğretmek sana kapı açar.", oneri: "Aynı anda en fazla iki işe söz ver." },
  yengec: { genel: "Ev ve aile konuları yeniden şekilleniyor.", ask: "Kırılınca susmak yerine söylemek rahatlatır.", is: "Güvendiğin birinin önerisi işine yarayabilir.", oneri: "Haftada bir akşamı yalnız kendine ayır." },
  aslan: { genel: "Sahne senin ama bu yıl alkışı paylaşmak daha çok keyif verir.", ask: "Partnerini öne çıkarmak seni küçültmez, büyütür.", is: "Yaratıcı bir fikrini göstermekten çekinme.", oneri: "Her hafta birini içten kutla." },
  basak: { genel: "Mükemmel olmasa da başlamak yılın dersi.", ask: "Düzeltmek yerine sevmek: küçük kusurları bırak.", is: "Düzenin fark ediliyor, yükünü paylaşmayı öğren.", oneri: "Listene dinlenmeyi de yaz." },
  terazi: { genel: "Kararsız kaldığın bir konuda netleşeceksin.", ask: "Ortayı bulurken kendi isteğini de söyle.", is: "Ortaklık ve iş birliği yılın anahtarı.", oneri: "Küçük kararları bir dakikada ver." },
  akrep: { genel: "Eski bir defteri kapatıp hafifleyeceksin.", ask: "Güven, sınamakla değil paylaşmakla artar.", is: "Derinlemesine çalıştığın konu değer kazanır.", oneri: "Bir kırgınlığı bu yıl geride bırak." },
  yay: { genel: "Yol, öğrenme ve keşif isteğin yüksek.", ask: "Özgürlüğünle bağlılığın aynı cümlede olabilir.", is: "Öğrendiğin yeni bir beceri kısa sürede işe döner.", oneri: "Her mevsim için bir gezi planla." },
  oglak: { genel: "Emeğin görünür oluyor; dinlenmeyi de hak ettin.", ask: "Plan yapmadığınız bir gün size çok iyi gelir.", is: "Uzun süredir beklediğin sorumluluk gelebilir.", oneri: "Ayda bir günü tamamen boş bırak." },
  kova: { genel: "Farklı bir fikrin çevrende karşılık buluyor.", ask: "Duygunu açıklamak, espri yapmaktan daha etkili.", is: "Teknoloji ve topluluk işleri sana göre.", oneri: "Kalabalıkta değil, bire bir vakit geçir." },
  balik: { genel: "Hayal ettiğini takvime yazınca gerçekleşmeye başlıyor.", ask: "Şefkatin güçlü; karşılığını istemekten çekinme.", is: "Sanat ve bakım işlerinde parlarsın.", oneri: "Hayır demeyi haftada bir kez dene." },
};
