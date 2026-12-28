// Tek kişilik ya da sırayla oynanan oyunların içerikleri. Sayılar yaygın kabul gören yuvarlak değerlerdir.

export interface Estimate {
  q: string;
  v: number;
  unit: string;
}
export const SIZES: Estimate[] = [
  { q: "Eyfel Kulesi'nin yüksekliği", v: 330, unit: "metre" },
  { q: "Galata Kulesi'nin yüksekliği", v: 63, unit: "metre" },
  { q: "Everest'in yüksekliği", v: 8849, unit: "metre" },
  { q: "Ağrı Dağı'nın yüksekliği", v: 5137, unit: "metre" },
  { q: "Burj Khalifa'nın yüksekliği", v: 828, unit: "metre" },
  { q: "Pisa Kulesi'nin yüksekliği", v: 56, unit: "metre" },
  { q: "1915 Çanakkale Köprüsü'nün orta açıklığı", v: 2023, unit: "metre" },
  { q: "15 Temmuz Şehitler Köprüsü'nün orta açıklığı", v: 1074, unit: "metre" },
  { q: "Titanik'in uzunluğu", v: 269, unit: "metre" },
  { q: "Bir futbol sahasının uzunluğu", v: 105, unit: "metre" },
  { q: "Bir futbol kalesinin genişliği", v: 732, unit: "santimetre" },
  { q: "Basketbol potasının yerden yüksekliği", v: 305, unit: "santimetre" },
  { q: "Bir tenis kortunun uzunluğu", v: 24, unit: "metre" },
  { q: "Penaltı noktasının kaleye uzaklığı", v: 11, unit: "metre" },
  { q: "Olimpik yüzme havuzunun uzunluğu", v: 50, unit: "metre" },
  { q: "Yetişkin bir zürafanın boyu", v: 550, unit: "santimetre" },
  { q: "En büyük mavi balinaların uzunluğu", v: 30, unit: "metre" },
  { q: "Masa tenisi masasının uzunluğu", v: 274, unit: "santimetre" },
  { q: "A4 kâğıdın uzun kenarı", v: 297, unit: "milimetre" },
  { q: "Bir banka kartının uzun kenarı", v: 86, unit: "milimetre" },
  { q: "Özgürlük Heykeli'nin kaidesiyle yüksekliği", v: 93, unit: "metre" },
  { q: "Boeing 747-400 uçağının kanat açıklığı", v: 64, unit: "metre" },
];
export const WEIGHTS: Estimate[] = [
  { q: "Bir masa tenisi topu", v: 2.7, unit: "gram" },
  { q: "Bir golf topu", v: 46, unit: "gram" },
  { q: "Bir tenis topu", v: 58, unit: "gram" },
  { q: "Bir futbol topu", v: 430, unit: "gram" },
  { q: "Bir basketbol topu", v: 620, unit: "gram" },
  { q: "Orta boy bir tavuk yumurtası", v: 60, unit: "gram" },
  { q: "Yetişkin insan beyni", v: 1400, unit: "gram" },
  { q: "Bir ev kedisi", v: 4.5, unit: "kilo" },
  { q: "Yetişkin erkek Afrika fili", v: 6000, unit: "kilo" },
  { q: "Yetişkin bir zürafa", v: 1200, unit: "kilo" },
  { q: "Bir binek atı", v: 500, unit: "kilo" },
  { q: "Yetişkin erkek beyaz gergedan", v: 2300, unit: "kilo" },
  { q: "Bir imparator penguen", v: 30, unit: "kilo" },
  { q: "Bir koala", v: 10, unit: "kilo" },
  { q: "Erkekler gülle atmada kullanılan gülle", v: 7.26, unit: "kilo" },
  { q: "Dünya Kupası heykelciği", v: 6.2, unit: "kilo" },
  { q: "Merkez bankalarındaki standart altın külçe", v: 12.4, unit: "kilo" },
  { q: "Eyfel Kulesi'nin metal iskeleti", v: 7300, unit: "ton" },
  { q: "Büyük bir mavi balina", v: 150, unit: "ton" },
  { q: "Dünyanın en küçük kuşu, arı sinek kuşu", v: 2, unit: "gram" },
];

/** İki sayı arasındaki kata göre puan: en çok yüzde 5 sapma 100, 4 kat 0 */
export function estimateScore(guess: number, real: number): number {
  if (!(guess > 0)) return 0;
  const r = Math.max(guess / real, real / guess);
  const steps: [number, number][] = [[1.05, 100], [1.25, 75], [2, 35], [4, 0]];
  if (r <= steps[0][0]) return 100;
  for (let i = 1; i < steps.length; i++) {
    const [r1, p1] = steps[i];
    const [r0, p0] = steps[i - 1];
    if (r <= r1) return Math.round(p0 + ((Math.log(r) - Math.log(r0)) / (Math.log(r1) - Math.log(r0))) * (p1 - p0));
  }
  return 0;
}

// ---------- Neredeyim? ----------

export const PLACES: { name: string; lat: number; lng: number; clues: [string, string, string] }[] = [
  { name: "Kapadokya, Nevşehir", lat: 38.64, lng: 34.83, clues: ["Sabahları gökyüzü renk renk dolar.", "Evlerin bir kısmı kayaya oyulmuş.", "Peribacaları ve sıcak hava balonları."] },
  { name: "Mardin", lat: 37.31, lng: 40.74, clues: ["Teraslardan ucu görünmeyen bir ova izlenir.", "Taş evler sarı bal rengindedir.", "Mezopotamya'ya bakan, telkârisiyle ünlü şehir."] },
  { name: "Pamukkale, Denizli", lat: 37.92, lng: 29.12, clues: ["Ayakkabılar girişte çıkarılır.", "Bembeyaz bir yamaç, içinde ılık su var.", "Travertenler ve Hierapolis."] },
  { name: "Efes, İzmir", lat: 37.94, lng: 27.34, clues: ["Bir zamanlar limanı vardı, deniz çekildi.", "Çok eski bir kütüphanenin cephesi ayakta.", "Celsus Kütüphanesi ve Artemis Tapınağı."] },
  { name: "Trabzon", lat: 41.0, lng: 39.72, clues: ["Yamaçlar yemyeşil, hava çoğu gün yağmurlu.", "Yakında kayalığa asılı bir manastır var.", "Sümela, hamsi ve bordo mavi."] },
  { name: "Van", lat: 38.5, lng: 43.38, clues: ["Deniz gibi ama suyu sodalı.", "Kahvaltısı sofralara sığmaz.", "Akdamar Adası ve gözleri farklı renkte kediler."] },
  { name: "Göbeklitepe, Şanlıurfa", lat: 37.22, lng: 38.92, clues: ["Tarih kitapları burası yüzünden yeniden yazıldı.", "T biçiminde dev taşlar var.", "On iki bin yıllık tapınak alanı."] },
  { name: "Paris, Fransa", lat: 48.86, lng: 2.35, clues: ["Ortasından bir nehir geçer, kıyısında kitap satılır.", "Dünyanın en çok gezilen müzelerinden biri burada.", "Demir kulesiyle âşıkların şehri."] },
  { name: "Roma, İtalya", lat: 41.9, lng: 12.5, clues: ["Çeşmesine arkanı dönüp para atarsın.", "İçinde ayrı bir ülke var.", "Kolezyum burada."] },
  { name: "Venedik, İtalya", lat: 45.44, lng: 12.33, clues: ["Burada trafik ışığı yok.", "Şubatta herkes maske takar.", "Kanallar ve gondollar."] },
  { name: "Tokyo, Japonya", lat: 35.68, lng: 139.69, clues: ["Trenler saniyesi saniyesine gelir.", "Dünyanın en kalabalık yaya geçidi burada.", "Shibuya ve kiraz çiçekleri."] },
  { name: "New York, ABD", lat: 40.71, lng: -74.01, clues: ["Taksiler sarı, metro gece de çalışır.", "Dev bir park gökdelenlerin ortasında.", "Özgürlük Heykeli burada."] },
  { name: "Rio de Janeiro, Brezilya", lat: -22.91, lng: -43.17, clues: ["Şehrin içinde orman, önünde upuzun kumsal var.", "Karnavalı dünyaca ünlü.", "Kollarını açmış dev İsa heykeli."] },
  { name: "Sidney, Avustralya", lat: -33.87, lng: 151.21, clues: ["Yılbaşına herkesten önce girenlerden.", "Aralık ayında plaja gidilir.", "Yelkene benzeyen opera binası."] },
  { name: "Giza, Mısır", lat: 29.98, lng: 31.13, clues: ["Şehir biter bitmez çöl başlar.", "Burnu olmayan bir bekçisi var.", "Piramitler."] },
  { name: "Machu Picchu, Peru", lat: -13.16, lng: -72.54, clues: ["Nefesin kesilir, yükseklik iki bin metreyi geçer.", "Lamalar taş duvarların arasında dolaşır.", "İnkaların kayıp şehri."] },
  { name: "Agra, Hindistan", lat: 27.18, lng: 78.04, clues: ["Bir hükümdar burayı eşinin anısına yaptırdı.", "Beyaz mermer, gün ışığıyla renk değiştirir.", "Tac Mahal."] },
  { name: "Reykjavik, İzlanda", lat: 64.15, lng: -21.94, clues: ["Yazın gece olmaz, kışın gündüz kısacıktır.", "Yerden kaynar su fışkırır.", "Kuzey ışıklarının adası."] },
  { name: "Atina, Yunanistan", lat: 37.98, lng: 23.73, clues: ["Komşumuzun başkenti.", "Tepesindeki tapınak şehrin her yerinden görünür.", "Akropolis burada."] },
  { name: "Petra, Ürdün", lat: 30.33, lng: 35.44, clues: ["Dar bir kanyondan yürüyerek girilir.", "Kayalar gül rengidir.", "Kayaya oyulmuş Hazine binası."] },
  { name: "Cape Town, Güney Afrika", lat: -33.92, lng: 18.42, clues: ["Plajda penguen görebilirsin.", "Arkasındaki dağın tepesi dümdüz.", "Kıtanın güney ucundaki Masa Dağı."] },
  { name: "Moskova, Rusya", lat: 55.75, lng: 37.62, clues: ["Metro istasyonları saray gibi.", "Kışın sıcaklık eksi yirmiyi görür.", "Kızıl Meydan ve soğan kubbeler."] },
  { name: "Barselona, İspanya", lat: 41.39, lng: 2.17, clues: ["Bir kilisenin yapımı yüz yılı aşkın sürüyor.", "Akşam yemeği dokuzdan önce yenmez.", "Gaudi'nin şehri."] },
  { name: "Marakeş, Fas", lat: 31.63, lng: -7.99, clues: ["Şehrin duvarları kızıl toprak rengi.", "Akşam meydanda yılan oynatıcıları ve hikâyeciler var.", "Kuzey Afrika'nın ünlü çarşıları."] },
];

// ---------- Müzik Quiz ----------
// Telif süresi dolmuş ezgiler; uygulama kendi sesiyle çalar. Biçim: nota:süre (vuruş)

export const TUNES: { title: string; bpm: number; notes: string }[] = [
  { title: "Neşeye Övgü (Beethoven)", bpm: 130, notes: "E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2" },
  { title: "Für Elise (Beethoven)", bpm: 140, notes: "E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5" },
  { title: "5. Senfoni (Beethoven)", bpm: 150, notes: "G4:.5 G4:.5 G4:.5 D#4:3 F4:.5 F4:.5 F4:.5 D4:3" },
  { title: "Türk Marşı (Mozart)", bpm: 125, notes: "B4:.25 A4:.25 G#4:.25 A4:.25 C5:1 D5:.25 C5:.25 B4:.25 C5:.25 E5:1 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:1" },
  { title: "Küçük Bir Gece Müziği (Mozart)", bpm: 130, notes: "G4:1 R:.5 D4:.5 G4:1 R:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5:1.5 R:.5 C5:1 R:.5 A4:.5 C5:1 R:.5 A4:.5 C5:.5 A4:.5 F#4:.5 A4:.5 D4:1.5" },
  { title: "Jingle Bells", bpm: 180, notes: "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4" },
  { title: "Doğum Günü Şarkısı", bpm: 120, notes: "G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2 G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2" },
  { title: "Parla Parla Küçük Yıldız", bpm: 120, notes: "C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2" },
  { title: "Tembel Çocuk (Frère Jacques)", bpm: 130, notes: "C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2" },
  { title: "İlkbahar (Vivaldi)", bpm: 120, notes: "C5:.5 E5:.5 E5:.5 E5:.5 D5:.25 C5:.25 G5:1.5 G5:.25 F5:.25 E5:.5 E5:.5 E5:.5 D5:.25 C5:.25 G5:1.5" },
  { title: "Kuğu Gölü (Çaykovski)", bpm: 90, notes: "E5:2 A4:.5 B4:.5 C5:.5 D5:.5 E5:1.5 C5:.5 E5:1.5 C5:.5 E5:1.5 A4:.5 C5:.5 A4:.5 F4:.5 C5:.5 A4:2" },
  { title: "Ninni (Brahms)", bpm: 90, notes: "E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5:1 B4:1 A4:1 A4:1 G4:1.5" },
  { title: "Kanon (Pachelbel)", bpm: 70, notes: "F#5:1 E5:1 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1" },
  { title: "Kankan (Offenbach)", bpm: 150, notes: "C4:2 D4:.5 F4:.5 E4:.5 D4:.5 G4:1 G4:1 G4:.5 A4:.5 E4:.5 F4:.5 D4:1 D4:1 D4:.5 F4:.5 E4:.5 D4:.5 C4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5" },
  { title: "Wilhelm Tell (Rossini)", bpm: 150, notes: "G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 D5:.5 E5:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 E5:.25 E5:.25 D5:.5 B4:.5 G4:.5" },
  { title: "Sabah (Grieg)", bpm: 110, notes: "G5:.5 E5:.5 D5:.5 C5:.5 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 D5:.25 E5:.25 D5:.25 E5:.25 G5:.5 E5:.5 G5:.5 A5:.5 E5:.5 A5:.5 G5:1" },
  { title: "Dağ Kralının Mağarasında (Grieg)", bpm: 140, notes: "A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:1 D#4:.5 B3:.5 D#4:1 D4:.5 A#3:.5 D4:1 A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:2" },
  { title: "Gelin Marşı (Wagner)", bpm: 90, notes: "C4:1 F4:.75 F4:.25 F4:2 C4:1 G4:.75 E4:.25 F4:2" },
  { title: "Greensleeves", bpm: 130, notes: "A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2" },
];

// ---------- Kaç doğumlu? ----------

export const BIRTH_YEARS: [string, number][] = [
  ["Tarkan", 1972], ["Sezen Aksu", 1954], ["Cem Yılmaz", 1973], ["Beren Saat", 1984], ["Kıvanç Tatlıtuğ", 1983], ["Acun Ilıcalı", 1969], ["Haluk Bilginer", 1954], ["Türkan Şoray", 1945], ["Ajda Pekkan", 1946], ["Hadise", 1985], ["Kenan İmirzalıoğlu", 1974], ["Tuba Büyüküstün", 1982], ["Arda Güler", 2005], ["Hakan Çalhanoğlu", 1994], ["Lionel Messi", 1987], ["Cristiano Ronaldo", 1985], ["Leonardo DiCaprio", 1974], ["Brad Pitt", 1963], ["Tom Cruise", 1962], ["Shakira", 1977], ["Beyoncé", 1981], ["Taylor Swift", 1989], ["Rihanna", 1988], ["Billie Eilish", 2001], ["Keanu Reeves", 1964], ["Tom Hanks", 1956], ["Zendaya", 1996], ["Fatih Terim", 1953], ["Şener Şen", 1941], ["Angelina Jolie", 1975], ["Johnny Depp", 1963], ["Scarlett Johansson", 1984], ["Emma Watson", 1990], ["Daniel Radcliffe", 1989], ["Burak Özçivit", 1984], ["Murat Boz", 1980], ["Ata Demirer", 1972], ["Kylian Mbappé", 1998],
];

// ---------- Hangisi daha? ----------

export const COMPARES: { q: string; unit: string; items: [string, number][] }[] = [
  { q: "Hangi ilin nüfusu daha fazla?", unit: "milyon kişi", items: [["İstanbul", 15.7], ["Ankara", 5.8], ["İzmir", 4.5], ["Bursa", 3.2], ["Antalya", 2.7], ["Konya", 2.3], ["Kocaeli", 2.1], ["Mersin", 1.9], ["Diyarbakır", 1.8], ["Kayseri", 1.4], ["Samsun", 1.3], ["Eskişehir", 0.9], ["Trabzon", 0.8], ["Edirne", 0.4], ["Bayburt", 0.09]] },
  { q: "Hangi ülkenin yüzölçümü daha büyük?", unit: "bin km²", items: [["Rusya", 17098], ["Kanada", 9985], ["ABD", 9834], ["Brezilya", 8516], ["Avustralya", 7692], ["Hindistan", 3287], ["Arjantin", 2780], ["Kazakistan", 2725], ["Mısır", 1002], ["Türkiye", 784], ["Fransa", 552], ["Japonya", 378], ["İtalya", 301], ["Yunanistan", 132], ["Hollanda", 42]] },
  { q: "Hangi dağ daha yüksek?", unit: "metre", items: [["Everest", 8849], ["K2", 8611], ["Aconcagua", 6961], ["Kilimanjaro", 5895], ["Elbruz", 5642], ["Ağrı Dağı", 5137], ["Mont Blanc", 4806], ["Süphan", 4058], ["Erciyes", 3917], ["Fuji", 3776], ["Olimpos (Yunanistan)", 2918], ["Uludağ", 2543]] },
  { q: "Hangi hayvan daha hızlı koşar?", unit: "km/saat", items: [["Çita", 110], ["Aslan", 80], ["Tavşan", 72], ["Devekuşu", 70], ["Zürafa", 60], ["Kurt", 55], ["Kedi", 48], ["Fil", 40], ["İnsan (rekor)", 45], ["Domuz", 17]] },
  { q: "Hangisi 100 gramda daha çok kalori içerir?", unit: "kalori", items: [["Zeytinyağı", 884], ["Fındık", 628], ["Sütlü çikolata", 535], ["Bal", 304], ["Beyaz ekmek", 265], ["Haşlanmış yumurta", 155], ["Muz", 89], ["Haşlanmış patates", 87], ["Elma", 52], ["Karpuz", 30], ["Salatalık", 15]] },
  { q: "Hangi gezegen Güneş'e daha uzak?", unit: "milyon km", items: [["Merkür", 58], ["Venüs", 108], ["Dünya", 150], ["Mars", 228], ["Jüpiter", 778], ["Satürn", 1430], ["Uranüs", 2870], ["Neptün", 4500]] },
  { q: "Hangisi daha yakın tarihte oldu?", unit: "yılında", items: [["Telefonun patenti", 1876], ["Eyfel Kulesi'nin açılışı", 1889], ["Titanik'in batışı", 1912], ["Cumhuriyetin ilanı", 1923], ["Ay'a ilk iniş", 1969], ["İlk iPhone", 2007], ["YouTube'un kuruluşu", 2005], ["Berlin Duvarı'nın yıkılışı", 1989], ["İstanbul'un fethi", 1453], ["Fransız Devrimi", 1789]] },
  { q: "Hangi hayvan daha uzun yaşar?", unit: "yıl (ortalama)", items: [["Dev kaplumbağa", 150], ["Fil", 65], ["Papağan (ara)", 50], ["At", 27], ["Kedi", 15], ["Köpek", 12], ["Tavşan", 9], ["Hamster", 2.5]] },
];

// ---------- Futbol ----------

export const FOOTBALL_QUIZ: { q: string; options: string[]; answer: number }[] = [
  { q: "2022 Dünya Kupası'nı hangi ülke kazandı?", options: ["Fransa", "Arjantin", "Hırvatistan", "Brezilya"], answer: 1 },
  { q: "Türkiye 2002 Dünya Kupası'nı kaçıncı bitirdi?", options: ["Dördüncü", "İkinci", "Üçüncü", "Beşinci"], answer: 2 },
  { q: "2000 yılında UEFA Kupası'nı hangi Türk takımı kazandı?", options: ["Fenerbahçe", "Beşiktaş", "Trabzonspor", "Galatasaray"], answer: 3 },
  { q: "Dünya Kupası'nı beş kez kazanan ilk ülke hangisi?", options: ["Almanya", "Brezilya", "İtalya", "Arjantin"], answer: 1 },
  { q: "Şampiyonlar Ligi'ni en çok kazanan kulüp hangisi?", options: ["Milan", "Liverpool", "Real Madrid", "Bayern Münih"], answer: 2 },
  { q: "Hakan Şükür 2002'de Güney Kore'ye golü kaçıncı saniyede attı?", options: ["11", "21", "31", "45"], answer: 0 },
  { q: "Euro 2024'ü hangi ülke kazandı?", options: ["İngiltere", "Fransa", "Almanya", "İspanya"], answer: 3 },
  { q: "Trabzonspor'un renkleri hangileri?", options: ["Bordo mavi", "Sarı lacivert", "Siyah beyaz", "Yeşil beyaz"], answer: 0 },
  { q: "2010 Dünya Kupası nerede oynandı?", options: ["Brezilya", "Güney Afrika", "Almanya", "Katar"], answer: 1 },
  { q: "Bir takım maça kaleci dahil kaç oyuncuyla başlar?", options: ["10", "11", "12", "9"], answer: 1 },
  { q: "Beşiktaş 1990-1992 arasında ligi üst üste kaç kez kazandı?", options: ["2", "3", "4", "5"], answer: 1 },
  { q: "Euro 2008'de Türkiye çeyrek finalde kimi eledi?", options: ["Çekya", "İsviçre", "Hırvatistan", "Almanya"], answer: 2 },
  { q: "Lionel Messi hangi kulübün altyapısından yetişti?", options: ["Barcelona", "Real Madrid", "Boca Juniors", "PSG"], answer: 0 },
  { q: "Dünya Kupası finallerinin tarihindeki en golcü futbolcu 2022 sonunda kimdi?", options: ["Pele", "Ronaldo", "Miroslav Klose", "Messi"], answer: 2 },
  { q: "Alex de Souza Türkiye'de hangi takımda oynadı?", options: ["Galatasaray", "Fenerbahçe", "Beşiktaş", "Bursaspor"], answer: 1 },
  { q: "Bursaspor Süper Lig'i hangi sezon kazandı?", options: ["2007-08", "2008-09", "2009-10", "2010-11"], answer: 2 },
  { q: "“Tanrı'nın Eli” golü kime aittir?", options: ["Maradona", "Zidane", "Pele", "Henry"], answer: 0 },
  { q: "San Siro hangi şehirdedir?", options: ["Roma", "Torino", "Napoli", "Milano"], answer: 3 },
  { q: "Anfield hangi takımın stadıdır?", options: ["Everton", "Liverpool", "Arsenal", "Chelsea"], answer: 1 },
  { q: "2005'te Şampiyonlar Ligi finali hangi şehirde oynandı?", options: ["İstanbul", "Atina", "Roma", "Paris"], answer: 0 },
];
export const CLUB_CLUES: { club: string; clues: [string, string, string] }[] = [
  { club: "Galatasaray", clues: ["1905'te lise öğrencileri kurdu.", "Hagi, Popescu ve Taffarel burada oynadı.", "Avrupa'da kupa kaldıran sarı kırmızılı takım."] },
  { club: "Fenerbahçe", clues: ["1907'de Kadıköy'de kuruldu.", "Alex, Appiah ve Roberto Carlos burada oynadı.", "Sarı lacivertli, Şükrü Saracoğlu'nda oynar."] },
  { club: "Beşiktaş", clues: ["1903'te jimnastik kulübü olarak kuruldu.", "Metin, Ali, Feyyaz üçlüsüyle anılır.", "Siyah beyazlı kartallar."] },
  { club: "Trabzonspor", clues: ["1967'de birkaç kulübün birleşmesiyle doğdu.", "Şenol Güneş kalesinde efsane oldu.", "Bordo mavili Karadeniz fırtınası."] },
  { club: "Real Madrid", clues: ["Kral arması taşır.", "Zidane, Figo, Ronaldo ve Beckham aynı kadrodaydı.", "Beyaz formalı, Bernabeu'da oynar."] },
  { club: "Barcelona", clues: ["Bir kulüpten daha fazlası derler.", "Xavi, Iniesta ve Messi altyapısından çıktı.", "Camp Nou'nun sahibi."] },
  { club: "Manchester United", clues: ["Stadına Düşler Tiyatrosu denir.", "Ferguson 26 yıl çalıştırdı.", "Kırmızı şeytanlar, Old Trafford."] },
  { club: "Liverpool", clues: ["Tribünleri maç öncesi hep birlikte şarkı söyler.", "2005'te 3-0'dan kupa kaldırdı.", "Gerrard ve Salah'ın takımı."] },
  { club: "Bayern Münih", clues: ["Ülkesinde en çok şampiyon olan kulüp.", "Müller, Neuer ve Lahm burada oynadı.", "Kırmızı beyazlı Bavyera takımı."] },
  { club: "Milan", clues: ["Stadını şehir rakibiyle paylaşır.", "Maldini, Kaka ve Shevchenko burada oynadı.", "Kırmızı siyahlı İtalyan takımı."] },
  { club: "Juventus", clues: ["Lakabı Yaşlı Hanım.", "Buffon, Del Piero ve Nedved burada oynadı.", "Siyah beyazlı Torino takımı."] },
  { club: "Bursaspor", clues: ["Arması timsahtır.", "2010'da İstanbul dışından şampiyon oldu.", "Yeşil beyazlı takım."] },
];

// ---------- Harf Turu ----------
// Her harf için üç soru; cevap o harfle başlar

export const LETTER_ROUND: Record<string, [string, string][]> = {
  A: [["Kovandan bal yapan böcek", "arı"], ["Güneydeki turizm başkenti, narenciyesiyle ünlü il", "antalya"], ["Eve girerken kullanılan metal", "anahtar"]],
  B: [["Kahvaltıda ekmeğe sürülen, arıların yaptığı", "bal"], ["Suda yaşayan, solungaçlı hayvan", "balık"], ["Uludağ'ın bulunduğu il", "bursa"]],
  C: [["Evin ışık giren saydam parçası", "cam"], ["Yoğurt, salatalık ve sarımsakla yapılan soğuk eşlikçi", "cacık"], ["Perşembeden sonraki gün", "cuma"]],
  Ç: [["Türkiye'de günde bardaklarca içilir", "çay"], ["Ayakkabının içine giyilen", "çorap"], ["Truva'nın ve boğaz savaşının ili", "çanakkale"]],
  D: [["Denizdeki tuzlu suyun kıyıya vuran hareketi", "dalga"], ["Göz yaşının bir tanesi", "damla"], ["Evlenen çiftin yaptığı kutlama", "düğün"]],
  E: [["Newton'ın başına düştüğü anlatılan meyve", "elma"], ["Fırından çıkan temel yiyecek", "ekmek"], ["Yazdan sonra okulların açıldığı ay", "eylül"]],
  F: [["Hortumlu, en büyük kara hayvanı", "fil"], ["Karadeniz'in ünlü kuruyemişi", "fındık"], ["Dişleri temizlemekte kullanılır", "fırça"]],
  G: [["Sevgiliye verilen dikenli çiçek", "gül"], ["Baklavasıyla ünlü il", "gaziantep"], ["Işığını kendi üreten, bizi ısıtan yıldız", "güneş"]],
  H: [["Yedi günden oluşan süre", "hafta"], ["Devenin sırtındaki çıkıntı", "hörgüç"], ["Paketlenip doğum gününde verilir", "hediye"]],
  I: [["Yağmurda kalınca olduğun hâl", "ıslak"], ["Yeşil yapraklı, Temel Reis'in sevdiği sebze", "ıspanak"], ["Karanlığı aydınlatan", "ışık"]],
  İ: [["İki kıtaya yayılan şehir", "istanbul"], ["Kumaş dikerken kullanılan ince metal", "iğne"], ["Saat Kulesi ve boyozuyla ünlü Ege ili", "izmir"]],
  J: [["Müsabakada puan veren kurul", "jüri"], ["Saça şekil vermek için sürülen parlak ürün", "jöle"], ["Köylerde güvenliği sağlayan kolluk", "jandarma"]],
  K: [["Miyavlayan ev hayvanı", "kedi"], ["Türk usulü pişirilip falına bakılan içecek", "kahve"], ["Yaprakların döküldüğü ay", "kasım"]],
  L: [["Çorbaya sıkılan sarı meyve", "limon"], ["Osmanlı'da bir döneme adını veren çiçek", "lale"], ["İnce hamurlu, kıymalı, dürüm yapılan yiyecek", "lahmacun"]],
  M: [["Vapurun peşinden uçan kuş", "martı"], ["Kayseri'nin yoğurtlu hamur yemeği", "mantı"], ["Zarfa konup gönderilen yazı", "mektup"]],
  N: [["Taneleri kırmızı, kabuğu sert sonbahar meyvesi", "nar"], ["Evlilikten önce yüzük takılan tören", "nişan"], ["Mısır'dan geçen uzun nehir", "nil"]],
  O: [["Yakacak için kesilen ağaç parçası", "odun"], ["Ağaçların bir arada bulunduğu yer", "orman"], ["Yılın ilk ayı", "ocak"]],
  Ö: [["Vak vak diyen hayvan", "ördek"], ["Sınıfta ders anlatan kişi", "öğretmen"], ["Yemek yaparken üste takılan", "önlük"]],
  P: [["Üzümden kaynatılan koyu tatlı şurup", "pekmez"], ["Kaşar, ezine, tulum hangi yiyeceğin türleridir", "peynir"], ["İtalya'nın yuvarlak, malzemeli hamuru", "pizza"]],
  R: [["Uyurken görülen", "rüya"], ["Yaprakları savuran hava akımı", "rüzgar"], ["Duvara asılan, fırçayla yapılan", "resim"]],
  S: [["Zamanı gösteren alet", "saat"], ["Susamlı halka", "simit"], ["Doğrarken göz yaşartan sebze", "soğan"]],
  Ş: [["Yağmurda açılır", "şemsiye"], ["Çaya atılan tatlı küp", "şeker"], ["Göbeklitepe'nin bulunduğu il", "şanlıurfa"]],
  T: [["Raylar üzerinde giden taşıt", "tren"], ["Zarla ve pulla oynanan oyun", "tavla"], ["Sümela Manastırı'nın ili", "trabzon"]],
  U: [["Bavulla binilen, gökte giden taşıt", "uçak"], ["Bursa'nın kayak dağı", "uludağ"], ["Çocukların ipe bağlayıp gökyüzüne saldığı", "uçurtma"]],
  Ü: [["Salkım hâlinde yetişen meyve", "üzüm"], ["Kırışık kıyafeti düzelten alet", "ütü"], ["Kız Kulesi'nin karşısındaki ilçe", "üsküdar"]],
  V: [["Boğazda yolcu taşıyan gemi", "vapur"], ["Gölü ve kahvaltısıyla ünlü il", "van"], ["Çiçek konan kap", "vazo"]],
  Y: [["Ayranın ana malzemesi", "yoğurt"], ["Nişanda parmağa takılan", "yüzük"], ["En sıcak mevsim", "yaz"]],
  Z: [["Kahvaltının siyahı da yeşili de olan taneli yiyeceği", "zeytin"], ["Uzun boyunlu hayvan", "zürafa"], ["Mektubun konduğu kâğıt kılıf", "zarf"]],
};
export const ROUND_LETTERS = Object.keys(LETTER_ROUND);
