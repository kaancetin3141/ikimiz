// İki telefondan oynanan oyunların içeriği. Bütün metinler İkimiz için yazıldı.

// ---------- Açık Artırma: [madde, gizli değer 1-10] ----------

export const AUCTIONS: { id: string; title: string; items: [string, number][] }[] = [
  {
    id: "kahvalti",
    title: "Kahvaltı Sofrası",
    items: [["Bal kaymak", 10], ["Menemen", 9], ["Sucuklu yumurta", 9], ["Simit", 7], ["Ezine peyniri", 8], ["Kırma zeytin", 6], ["Demli çay", 10], ["Pişi", 7], ["Tereyağı", 6], ["Domates salatalık", 5], ["Kuru kayısı", 3], ["Hazır meyve suyu", 2], ["Bayat ekmek", 1], ["Su böreği", 9], ["Çilek reçeli", 5], ["Diyet bisküvi", 1]],
  },
  {
    id: "issiz-ada",
    title: "Issız Ada Çantası",
    items: [["Çakı", 9], ["Su arıtma şişesi", 10], ["Çakmak", 9], ["Çadır", 8], ["Hamak", 5], ["Olta takımı", 8], ["Güneş kremi", 5], ["Gitar", 4], ["Şarjsız telefon", 1], ["Battaniye", 6], ["Düdük", 5], ["Sözlük", 1], ["İlk yardım çantası", 10], ["Konserve fasulye", 7], ["Saç düzleştirici", 1], ["İp", 7]],
  },
  {
    id: "tatil",
    title: "Hayalindeki Tatil",
    items: [["Denize sıfır oda", 10], ["Sınırsız kahvaltı", 8], ["Tekne turu", 9], ["Gün batımı manzarası", 8], ["Çocuklu komşu oda", 1], ["Jakuzi", 7], ["Ücretsiz havalimanı servisi", 5], ["Animasyon ekibi", 2], ["Oda servisi", 7], ["Bozuk klima", 1], ["Masaj", 8], ["Dalış dersi", 7], ["Geç çıkış hakkı", 6], ["Kayalık plaj", 3], ["Sahilde akşam yemeği", 9], ["Hediyelik magnet", 2]],
  },
  {
    id: "super-guc",
    title: "Süper Güçler",
    items: [["Zamanı durdurmak", 10], ["Işınlanmak", 10], ["Uçmak", 9], ["Görünmezlik", 8], ["Zihin okumak", 9], ["Hayvanlarla konuşmak", 6], ["Hiç üşümemek", 4], ["Boş park yeri bulmak", 7], ["Tek kaş kaldırmak", 1], ["Her dili konuşmak", 8], ["Soğanda ağlamamak", 2], ["Kendini iyileştirmek", 9], ["Suyun altında nefes", 6], ["Kumandayı hep bulmak", 3], ["Hiç uyumadan dinç kalmak", 8], ["Dirseğini yalamak", 1]],
  },
  {
    id: "ideal-partner",
    title: "İdeal Partner Özellikleri",
    items: [["Dürüstlük", 10], ["İyi dinlemek", 9], ["Espri anlayışı", 9], ["Güzel yemek yapmak", 7], ["Özel günleri unutmamak", 6], ["İyi araba kullanmak", 4], ["Sarılmayı sevmek", 8], ["Aynı diziyi beklemek", 5], ["Özür dileyebilmek", 9], ["Güzel ıslık çalmak", 1], ["Cömertlik", 7], ["Sabır", 8], ["Horlamamak", 6], ["Çok takipçi", 1], ["Aileyle iyi geçinmek", 7], ["Pahalı saat", 2]],
  },
  {
    id: "sokak-lezzeti",
    title: "Sokak Lezzetleri",
    items: [["Midye dolma", 9], ["Kokoreç", 9], ["Balık ekmek", 8], ["Islak hamburger", 7], ["Kestane kebap", 6], ["Haşlanmış mısır", 6], ["Tantuni", 10], ["Kumpir", 7], ["Pamuk şeker", 3], ["Nohutlu pilav", 8], ["Halka tatlı", 7], ["Turşu suyu", 5], ["Soğuk patates kızartması", 1], ["Dondurma", 7], ["Gazı kaçmış gazoz", 1], ["Çiğ köfte", 8]],
  },
  {
    id: "ev",
    title: "Ortak Evimiz",
    items: [["Bulaşık makinesi", 10], ["Geniş kanepe", 9], ["Balkon", 9], ["Hızlı internet", 9], ["Şömine", 7], ["Kahve makinesi", 7], ["Gürültücü üst komşu", 1], ["Büyük yatak", 9], ["Projeksiyon", 6], ["Boş duvar takvimi", 1], ["Robot süpürge", 8], ["Çalışma masası", 5], ["Plastik çiçek", 1], ["Kitaplık", 5], ["Asansör", 8], ["Tek kişilik battaniye", 2]],
  },
  {
    id: "hayvan-ordusu",
    title: "Hayvan Ordusu",
    items: [["Fil", 10], ["Kaplan", 9], ["Gergedan", 9], ["Kartal", 7], ["Bal porsuğu", 8], ["Timsah", 8], ["Kurt sürüsü", 9], ["Kirpi", 4], ["Akvaryum balığı", 1], ["Kaz", 6], ["Goril", 9], ["Tavşan", 2], ["Arı kovanı", 7], ["Salyangoz", 1], ["Zürafa", 6], ["Uykucu kedi", 3]],
  },
];

// ---------- Date Oyunu ----------

export const DATE_LEVELS: { id: string; title: string; desc: string; questions: { q: string; o: string[] }[] }[] = [
  {
    id: "hafif",
    title: "Hafif",
    desc: "Isınma turu, bol gülme",
    questions: [
      { q: "Pazar sabahı ideal planım hangisi?", o: ["Öğlene kadar uyumak", "Uzun kahvaltı", "Erken yürüyüş", "Dizi maratonu"] },
      { q: "Asansörde sessizlik olunca ne yaparım?", o: ["Telefona bakarım", "Havadan konuşurum", "Kat numaralarını izlerim", "Aynaya bakarım"] },
      { q: "Markete bir şey için girince ne olur?", o: ["Tam onu alır çıkarım", "Beş şey daha alırım", "Alacağımı unuturum", "Yalnızca gezerim"] },
      { q: "Grup fotoğrafında nerede dururum?", o: ["Tam ortada", "En kenarda", "Fotoğrafı ben çekerim", "Arkada saklanırım"] },
      { q: "Yağmura şemsiyesiz yakalanınca?", o: ["Koşarım", "Bir yere sığınırım", "Tadını çıkarırım", "Söylenirim"] },
      { q: "Buzdolabında son dilim pasta var.", o: ["Hemen yerim", "Sana bırakırım", "İkiye bölerim", "Sen uyuyunca yerim"] },
      { q: "Yeni bir şehirde ilk ne yaparım?", o: ["Yemek ararım", "Müze gezerim", "Kaybolurum", "Otelde dinlenirim"] },
      { q: "Karaokede sıra bana gelirse?", o: ["Sahneyi alırım", "Arabesk söylerim", "Kaçarım", "Seni öne iterim"] },
      { q: "Alarm çalınca?", o: ["Hemen kalkarım", "Bir kez ertelerim", "Beş kez ertelerim", "Duymam bile"] },
      { q: "Uçakta nereye otururum?", o: ["Pencere", "Koridor", "Fark etmez", "Senin yanın yeter"] },
      { q: "Sürpriz doğum günü partisi yapılsa?", o: ["Bayılırım", "Önceden anlarım", "Utanırım", "Kaçarım"] },
      { q: "Tek yemekle bir hafta geçse hangisi?", o: ["Makarna", "Döner", "Pizza", "Çorba"] },
      { q: "Evde en çok hangi köşeyi severim?", o: ["Yatak", "Kanepe", "Mutfak", "Balkon"] },
      { q: "Tartışmada ilk tepkim?", o: ["Gülmek", "Susmak", "Uzun uzun anlatmak", "Yemek yapmak"] },
    ],
  },
  {
    id: "derin",
    title: "Derin",
    desc: "Birbirinizi gerçekten tanıyın",
    questions: [
      { q: "Beni en çok ne sakinleştirir?", o: ["Sarılmak", "Yalnız kalmak", "Konuşmak", "Müzik"] },
      { q: "En büyük korkum hangisine yakın?", o: ["Kaybetmek", "Başarısız olmak", "Yalnız kalmak", "Pişman olmak"] },
      { q: "Sevildiğimi en çok ne zaman hissederim?", o: ["Sözle söyleyince", "Zaman ayırınca", "İşimi kolaylaştırınca", "Dokununca"] },
      { q: "Kırıldığımda ne yaparım?", o: ["Hemen söylerim", "İçime atarım", "Soğuk davranırım", "Espriye vururum"] },
      { q: "On yıl sonra en çok neyi isterim?", o: ["Huzurlu bir ev", "Büyük bir kariyer", "Çok gezmiş olmak", "Kalabalık bir aile"] },
      { q: "Beni en çok ne gururlandırır?", o: ["Emeğimin görülmesi", "Birine yardım etmek", "Zoru başarmak", "Sevdiklerimin mutluluğu"] },
      { q: "Çocukluğumdan en çok neyi özlüyorum?", o: ["Sokak oyunlarını", "Bayram sabahlarını", "Kaygısızlığı", "Bir kişiyi"] },
      { q: "Karar verirken en çok neye güvenirim?", o: ["Mantığıma", "İçimdeki sese", "Sevdiklerime", "Deneyimlerime"] },
      { q: "Affetmesi en zor şey hangisi?", o: ["Yalan", "İlgisizlik", "Saygısızlık", "Verilen sözü tutmamak"] },
      { q: "Zor bir günde senden ne beklerim?", o: ["Dinlemeni", "Çözüm bulmanı", "Beni güldürmeni", "Yanımda susmanı"] },
      { q: "Bizde en sevdiğim şey ne?", o: ["Birlikte gülmemiz", "Güvenimiz", "Farklılıklarımız", "Geleceğe dair planlarımız"] },
      { q: "Kendimde değiştirmek istediğim şey?", o: ["Kararsızlığım", "Sabırsızlığım", "Fazla düşünmem", "Hayır diyememem"] },
      { q: "Mutluluk bana göre en çok nedir?", o: ["Huzur", "Heyecan", "Özgürlük", "Ait olmak"] },
    ],
  },
  {
    id: "cesur",
    title: "Cesur",
    desc: "Flörtöz sorular, yetişkin çiftler için",
    questions: [
      { q: "Sende ilk neye vuruldum?", o: ["Gülüşüne", "Gözlerine", "Sesine", "Özgüvenine"] },
      { q: "Bana en çok hangi hâlin çekici geliyor?", o: ["Yeni uyanmış", "Şık giyinmiş", "Ciddi çalışırken", "Benimle uğraşırken"] },
      { q: "İdeal öpücük nerede olur?", o: ["Yağmur altında", "Kapı eşiğinde", "Arabada", "Mutfakta"] },
      { q: "Mesajla flörtte en çok neye düşerim?", o: ["İmalı söze", "Ses kaydına", "Ani fotoğrafa", "Uzun iltifata"] },
      { q: "Romantik gecede olmazsa olmaz?", o: ["Müzik", "Loş ışık", "Güzel yemek", "Telefonların kapanması"] },
      { q: "Beni kıskandıran şey hangisi?", o: ["Eski sevgili bahsi", "Fazla samimi arkadaş", "Beğeniler", "Hiçbiri"] },
      { q: "Kalabalıkta bana nasıl dokunmanı isterim?", o: ["Elimi tut", "Belime sarıl", "Omzuma yaslan", "Yalnızca bak"] },
      { q: "Bir gece kaçamağı yapsak?", o: ["Deniz kenarı", "Dağ evi", "Şehir oteli", "Arabayla rastgele yol"] },
      { q: "Barışmanın en güzel yolu?", o: ["Uzun sarılma", "Öpücük", "Birlikte yemek", "Masaj"] },
      { q: "Beni en hızlı ne eritir?", o: ["Boynuma öpücük", "Kulağıma fısıltı", "Uzun bakış", "Sürpriz not"] },
      { q: "İlk hamleyi kim yapmalı?", o: ["Hep sen", "Hep ben", "Kim isterse", "Aynı anda"] },
      { q: "Dans etsek hangisi olurdu?", o: ["Yavaş dans", "Salsa", "Mutfakta saçma dans", "Kulüpte sabaha kadar"] },
    ],
  },
];

// ---------- Kaç Paraya? ----------

export const PRICE_TIERS = ["Bedavaya yaparım", "100 lira", "1.000 lira", "10.000 lira", "100.000 lira", "1 milyon lira", "Asla yapmam"];
export const PRICE_QUESTIONS: string[] = [
  "Bir ay boyunca telefonsuz yaşamak",
  "Saçını üç numaraya vurdurmak",
  "Bir hafta boyunca aynı kıyafeti giymek",
  "Eski sevgiline 'özledim' yazmak",
  "İşe ya da okula pijamayla gitmek",
  "Bir gece tek başına ormanda kalmak",
  "Canlı bir böcek yemek",
  "Bir yıl boyunca tatlı yememek",
  "Kalabalık bir metroda yüksek sesle şarkı söylemek",
  "Bütün fotoğraf galerini partnerine göstermek",
  "Bir ay yalnızca soğuk duş almak",
  "Kaynanana ya da kayınpederine bir gün boyunca fıkra anlatmak",
  "Yüzüne geçici dövme yaptırıp bir hafta gezmek",
  "Paraşütle atlamak",
  "Bir ay sosyal medyayı bırakmak",
  "Bir hafta boyunca her öğünde aynı yemeği yemek",
  "Hiç tanımadığın birinin düğününde halay başı olmak",
  "Bir gün boyunca kimseyle konuşmamak",
  "Arama geçmişini ailene okumak",
  "Bir hafta boyunca partnerinin seçtiği kıyafetleri giymek",
  "24 saat uyumamak",
  "Çocukken yazdığın günlüğü sahnede okumak",
  "Bir ay kahve ve çay içmemek",
  "Profil fotoğrafını bir hafta en kötü fotoğrafın yapmak",
  "Kışın denize girmek",
  "Bir hafta asansör kullanmamak",
];

// ---------- Kekle: zor bilgi sorusu, gerçek cevap ve yanıltmalar ----------

export const BLUFFS: { q: string; a: string; decoys: string[]; why: string }[] = [
  { q: "Bir ahtapotun kaç kalbi vardır?", a: "3", decoys: ["2", "8", "5"], why: "İkisi kanı solungaçlara, biri vücuda pompalar." },
  { q: "Kesilen parçası kendi kendine tamamlanabilen iç organ hangisidir?", a: "Karaciğer", decoys: ["Dalak", "Böbrek", "Pankreas"], why: "Karaciğer, bir bölümü alındığında yeniden eski büyüklüğüne yaklaşabilir." },
  { q: "Wombatların dışkısı hangi şekildedir?", a: "Küp", decoys: ["Halka", "Yıldız", "Silindir"], why: "Bağırsak duvarının farklı esnekliği dışkıyı küp biçimine sokar." },
  { q: "Zürafanın dili genellikle ne renktir?", a: "Mor-siyah", decoys: ["Turuncu", "Gri", "Yeşilimsi"], why: "Koyu rengin güneş yanığından koruduğu düşünülür." },
  { q: "İskoçya'nın ulusal hayvanı hangisidir?", a: "Tekboynuz", decoys: ["Geyik", "Yaban kedisi", "Altın kartal"], why: "Tekboynuz, yüzyıllardır İskoç kraliyet armasında yer alır." },
  { q: "Botanik tanıma göre hangisi üzümsü meyvedir?", a: "Muz", decoys: ["Çilek", "Ahududu", "Böğürtlen"], why: "Muz tek yumurtalıktan gelişen etli bir meyvedir, bu yüzden üzümsü sayılır. Çilek sayılmaz." },
  { q: "Osmanlı'da 4. Murad'ın yasakladığı içeceklerden biri hangisiydi?", a: "Kahve", decoys: ["Boza", "Şerbet", "Ayran"], why: "17. yüzyılda kahve ve tütün yasaklandı, kahvehaneler kapatıldı." },
  { q: "Türkiye'de lale hangi yüzyıldaki bir döneme adını verdi?", a: "18. yüzyıl", decoys: ["15. yüzyıl", "16. yüzyıl", "19. yüzyıl"], why: "Lale Devri 1718 ile 1730 arasıdır." },
  { q: "Venüs'te bir gün, bir yıldan nasıldır?", a: "Daha uzundur", decoys: ["Tam yarısıdır", "Eşittir", "On kat kısadır"], why: "Venüs kendi çevresinde yaklaşık 243, Güneş çevresinde yaklaşık 225 günde döner." },
  { q: "Bal arılarının kaç gözü vardır?", a: "5", decoys: ["2", "4", "8"], why: "İki büyük petek göz ve başın üstünde üç küçük basit göz bulunur." },
  { q: "Denizatlarında yavruları kim taşır?", a: "Erkek", decoys: ["Dişi", "Sürü sırayla", "Hiçbiri, yosuna bırakır"], why: "Dişi yumurtaları erkeğin kesesine bırakır, doğumu erkek yapar." },
  { q: "Dünyanın en eski bilinen anıtsal tapınaklarından Göbeklitepe hangi ildedir?", a: "Şanlıurfa", decoys: ["Mardin", "Gaziantep", "Diyarbakır"], why: "Göbeklitepe yaklaşık 11 bin yıllıktır ve Şanlıurfa yakınlarındadır." },
  { q: "Rusya ile Alaska arasındaki Diomede adaları birbirine en yakın yerde yaklaşık kaç kilometredir?", a: "4", decoys: ["40", "85", "150"], why: "Büyük Diomede Rusya'ya, Küçük Diomede ABD'ye aittir." },
  { q: "Kivinin anavatanı hangi ülkedir?", a: "Çin", decoys: ["Yeni Zelanda", "Avustralya", "Brezilya"], why: "Meyve Çin'den Yeni Zelanda'ya götürüldü ve adını orada aldı." },
  { q: "Eyfel Kulesi yazın neden birkaç santim uzar?", a: "Demir ısınınca genleşir", decoys: ["Zemin yükselir", "Kaldıraçlar çalışır", "Boya kabarır"], why: "Isınan metal genleşir; kule sıcak günlerde yaklaşık 15 santim uzayabilir." },
  { q: "Su samurları uyurken neden el ele tutuşur?", a: "Akıntıda ayrılmamak için", decoys: ["Isınmak için", "Avlanmak için", "Uyanık kalmak için"], why: "Birbirlerine ya da yosunlara tutunarak sürüklenmeyi önlerler." },
  { q: "Bir bulut ortalama ne kadar ağır olabilir?", a: "Yaklaşık 500 ton", decoys: ["Yaklaşık 5 kilo", "Yaklaşık 500 kilo", "Ağırlığı yoktur"], why: "Bir kilometreküplük kümülüs bulutunda yüzlerce ton su damlacığı bulunur." },
  { q: "Kleopatra'nın yaşadığı dönem hangisine daha yakındır?", a: "Ay'a ilk inişe", decoys: ["Giza piramidinin yapımına", "Yazının bulunmasına", "Stonehenge'in yapımına"], why: "Büyük Piramit Kleopatra'dan yaklaşık 2500, Ay'a iniş yaklaşık 2000 yıl uzaktadır." },
  { q: "Flamingolar pembe rengini nereden alır?", a: "Yedikleri karides ve yosunlardan", decoys: ["Güneş ışığından", "Tuzlu sudan", "Doğuştan gelen genden"], why: "Besinlerindeki karotenoid boyaları tüylerini pembeleştirir." },
  { q: "İstanbul'daki Tünel hattı dünyada kaçıncı yer altı toplu ulaşım hattıdır?", a: "İkinci", decoys: ["Birinci", "Beşinci", "Onuncu"], why: "1875'te açılan Tünel, Londra'dan sonra gelir." },
  { q: "Ketçap 1830'larda ABD'de ne olarak satılmıştı?", a: "İlaç", decoys: ["Boya", "Şampuan", "Sinek kovucu"], why: "Domates özü bir dönem hazımsızlığa iyi geldiği iddiasıyla hap olarak satıldı." },
  { q: "Salyangozlar ne kadar uzun uyuyabilir?", a: "3 yıla kadar", decoys: ["3 güne kadar", "3 haftaya kadar", "10 yıla kadar"], why: "Kurak dönemlerde bazı türler yıllarca uyku hâlinde kalabilir." },
  { q: "Van kedileri en çok hangi özelliğiyle bilinir?", a: "Farklı renkte iki göz", decoys: ["Kuyruksuz olması", "Altı parmaklı patiler", "Kıvırcık tüy"], why: "Bir gözü mavi, diğeri kehribar olabilen Van kedileri yüzmeyi de sever." },
  { q: "Tabanından tepesine ölçülünce Everest'ten daha uzun olan dağ hangisidir?", a: "Mauna Kea", decoys: ["Kilimanjaro", "Fuji", "Ağrı"], why: "Mauna Kea deniz tabanından ölçülünce 10 bin metreyi geçer." },
];

// ---------- İtiraz Var ve İsim Şehir ----------

export const OBJECTION_TOPICS: string[] = [
  "Düğünde görülen şeyler", "Tek elle kaldırılabilen şeyler", "Buzdolabında unutulan şeyler", "Annelerin söylediği cümleler",
  "Plaj çantasında bulunanlar", "Yağmurlu günde yapılacaklar", "Çantada kaybolan şeyler", "Komşudan istenen şeyler",
  "Uçakta sinir bozan şeyler", "Kırmızı olan şeyler", "Yuvarlak olan şeyler", "Asansörde yapılmaması gerekenler",
  "İlk buluşmada konuşulmayacak konular", "Kahvaltı masasında olanlar", "Pikniğe götürülenler", "Bayramda yapılanlar",
  "Türkülerde geçen kelimeler", "Berber ya da kuaförde duyulan sözler", "Ses çıkaran ev eşyaları", "Cebe sığan şeyler",
  "Çocukken korktuğumuz şeyler", "Pazarda satılanlar", "Doğum gününde olanlar", "Uzun yolda yapılanlar",
  "Hediye edilmeyecek şeyler", "Soğuk servis edilen yiyecekler", "Kış gelince çıkanlar", "Okulda yasak olan şeyler",
  "Sevgiliyle yapılacak ucuz planlar", "Denizde görülen şeyler", "Tamir gerektiren şeyler", "Kedilerin sevdiği şeyler",
];
export const CITY_COLUMNS = ["İsim", "Şehir", "Hayvan", "Bitki", "Eşya", "Ülke"];
export const CITY_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "İ", "K", "L", "M", "N", "P", "R", "S", "T", "Y"];
