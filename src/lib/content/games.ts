// "İkimiz" uygulaması oyun içerik bankası
// Beni Tanı testi, Doğruluk Cesaret, Hangisini Seçerdin ve Kim Daha Çok soruları
// Tüm içerikler types.ts içindeki tip tanımlarına uygundur.

import type { QuizQuestionDef, TruthDareItem, WouldYouRatherItem, MostLikelyItem } from "./types";

// ---------- Beni Tanı Testi ----------
// Bir partner kendi hakkında cevaplar, diğeri tahmin eder.
// Konular: yemek, müzik, film, çocukluk, hayaller, korkular,
// alışkanlıklar, aile, tatiller, sevdiği/sevmediği şeyler.

export const QUIZ_QUESTIONS: QuizQuestionDef[] = [
  // Yemek
  { id: "qz-001", question: "En sevdiğim yemek nedir?" },
  { id: "qz-002", question: "En sevmediğim yemek hangisidir?" },
  { id: "qz-003", question: "Kahvaltı soframdan asla eksik etmediğim şey nedir?" },
  { id: "qz-004", question: "Tatlı krizlerime iyi gelen tatlı hangisidir?" },
  { id: "qz-005", question: "Kahve mi içerim, çay mı?" },
  { id: "qz-006", question: "Dışarıda yemek yiyelim dediğimde aklıma ilk ne gelir?" },
  // Müzik
  { id: "qz-007", question: "En sevdiğim şarkıcı kimdir?" },
  { id: "qz-008", question: "Keyfim yerine gelmesi için dinlediğim şarkı hangisidir?" },
  { id: "qz-009", question: "Asla dinlemediğim müzik türü hangisidir?" },
  { id: "qz-010", question: "Konsere gitmeyi en çok istediğim sanatçı kimdir?" },
  // Film ve dizi
  { id: "qz-011", question: "En sevdiğim film hangisidir?" },
  { id: "qz-012", question: "Tek oturuşta bitirebileceğim dizi hangisidir?" },
  { id: "qz-013", question: "Film seçerken romantik komedi mi, gerilim mi tercih ederim?" },
  { id: "qz-014", question: "Sıkılmadan tekrar tekrar izlediğim film hangisidir?" },
  // Çocukluk
  { id: "qz-015", question: "Çocukluğumda olmak istediğim meslek neydi?" },
  { id: "qz-016", question: "Çocukken en çok korktuğum şey neydi?" },
  { id: "qz-017", question: "Çocukluğumun en tatlı anısı hangisidir?" },
  { id: "qz-018", question: "Küçükken ailemin bana söylediği takma adım neydi?" },
  // Hayaller
  { id: "qz-019", question: "Hayalimdeki tatil neresidir?" },
  { id: "qz-020", question: "Lotodan büyük ikramiye çıksa ilk ne yapardım?" },
  { id: "qz-021", question: "Hayatımdaki en büyük hayalim nedir?" },
  { id: "qz-022", question: "Emekliliğimde nerede yaşamak isterim?" },
  { id: "qz-023", question: "Ömrüm boyunca mutlaka yapmak istediğim bir şey nedir?" },
  // Korkular
  { id: "qz-024", question: "En büyük korkum nedir?" },
  { id: "qz-025", question: "Yükseklikten mi korkarım, kapalı alandan mı?" },
  { id: "qz-026", question: "Gözümü korkutan hayvan hangisidir?" },
  // Alışkanlıklar
  { id: "qz-027", question: "Sabah uyanınca ilk yaptığım şey nedir?" },
  { id: "qz-028", question: "Yatmadan önceki rutinimde neler vardır?" },
  { id: "qz-029", question: "Stresli anlarımda ilk ne yaparım?" },
  { id: "qz-030", question: "Kendimde düzeltmek istediğim alışkanlığım hangisidir?" },
  { id: "qz-031", question: "Sabah insanı mıyım, gece insanı mıyım?" },
  // Aile
  { id: "qz-032", question: "Ailemde bana en çok benzeyen kişi kimdir?" },
  { id: "qz-033", question: "Ailemin gözünde ben nasıl biriyimdir?" },
  { id: "qz-034", question: "Ailemden en çok kime düşkünüm?" },
  // Tatiller
  { id: "qz-035", question: "Deniz tatili mi, doğa tatili mi isterim?" },
  { id: "qz-036", question: "Tatilde her anı planlı mı olurum, yoksa kafamın estiği gibi mi ilerlerim?" },
  { id: "qz-037", question: "En sevdiğim mevsim hangisidir?" },
  { id: "qz-038", question: "Kar tatili mi, güneş tatili mi bana göre?" },
  // Sevdiği ve sevmediği şeyler
  { id: "qz-039", question: "En sevdiğim renk hangisidir?" },
  { id: "qz-040", question: "En sevdiğim çiçek hangisidir?" },
  { id: "qz-041", question: "Bana göre mükemmel bir akşam nasıl geçer?" },
  { id: "qz-042", question: "En sevdiğim koku hangisidir?" },
  { id: "qz-043", question: "En çok ne tür hediyeler almaktan hoşlanırım?" },
  { id: "qz-044", question: "En sevdiğim kitap hangisidir?" },
  { id: "qz-045", question: "En sevdiğim hayvan hangisidir?" },
  { id: "qz-046", question: "Bir hafta sonu beni en çok ne mutlu eder?" },
  { id: "qz-047", question: "En çok neye gülerim?" },
  { id: "qz-048", question: "Telefonumda en çok vakit geçirdiğim uygulama hangisidir?" },
  { id: "qz-049", question: "Alışverişe girince ilk hangi reyona yönelirim?" },
  { id: "qz-050", question: "Bir mağazada kendimi tutamayıp ne alırım?" },
  // Kendini tanıma
  { id: "qz-051", question: "En çok neyimle gurur duyarım?" },
  { id: "qz-052", question: "Hayatımda şimdiye kadarki en doğru kararım neydi?" },
  { id: "qz-053", question: "Kızdığımda ilk tepkim ne olur?" },
  { id: "qz-054", question: "Müthiş bir haber aldığımda ilk kime koşarım?" },
  { id: "qz-055", question: "Kendimi en huzurlu hissettiğim yer neresidir?" },
  { id: "qz-056", question: "Favori içeceğim nedir?" },
];

// ---------- Doğruluk Cesaret ----------
// Her seviye tatlı başlangıçlardan samimi itiraflara doğru kademelenir.
// Ton her zaman flörtöz ama zarif ve saygılıdır.

export const TRUTH_DARE_ITEMS: TruthDareItem[] = [
  // --- Doğruluk: Hafif ---
  { id: "td-001", type: "dogruluk", level: "hafif", text: "Bende ilk dikkatini çeken ne oldu?" },
  { id: "td-002", type: "dogruluk", level: "hafif", text: "Bana telefonunda hangi isimle kayıtlısın?" },
  { id: "td-003", type: "dogruluk", level: "hafif", text: "Beni ilk gördüğün an aklından tam olarak ne geçti?" },
  { id: "td-004", type: "dogruluk", level: "hafif", text: "Benim hangi alışkanlığım seni en çok gülümsetiyor?" },
  { id: "td-005", type: "dogruluk", level: "hafif", text: "Benden gizlice yaptığın en tatlı şey ne?" },
  { id: "td-006", type: "dogruluk", level: "hafif", text: "Birlikte izlediğimiz filmlerden hangisini gizlice sıkıcı buldun?" },
  { id: "td-007", type: "dogruluk", level: "hafif", text: "İlk buluşmamızdan önce ayna karşısında kaç dakika geçirdin?" },
  { id: "td-008", type: "dogruluk", level: "hafif", text: "Beni tek bir kelimeyle anlatsan hangi kelimeyi seçerdin?" },
  { id: "td-009", type: "dogruluk", level: "hafif", text: "Birlikte yaptığımız şeylerden hangisini hiç sıkılmadan tekrar tekrar yapabilirdin?" },
  { id: "td-010", type: "dogruluk", level: "hafif", text: "Bana 'iyi ki' dediğin an hangisiydi?" },
  { id: "td-011", type: "dogruluk", level: "hafif", text: "Bende kıskandığın bir özellik var mı, hangisi?" },

  // --- Doğruluk: Orta ---
  { id: "td-012", type: "dogruluk", level: "orta", text: "Benim hakkımda sana en çok neyi sormaktan çekinirsin?" },
  { id: "td-013", type: "dogruluk", level: "orta", text: "İlk tanıştığımızda arkadaşlarına benim için ne anlattın?" },
  { id: "td-014", type: "dogruluk", level: "orta", text: "Hiç benden utandığın bir an oldu mu, hangisi?" },
  { id: "td-015", type: "dogruluk", level: "orta", text: "Bende değişmesini istediğin ama dile getiremediğin bir şey var mı?" },
  { id: "td-016", type: "dogruluk", level: "orta", text: "Beni kıskandığın bir an oldu mu?" },
  { id: "td-017", type: "dogruluk", level: "orta", text: "Ailenin benim hakkımdaki ilk izlenimi neydi?" },
  { id: "td-018", type: "dogruluk", level: "orta", text: "İlişkimizde seni en çok gururlandıran an neydi?" },
  { id: "td-019", type: "dogruluk", level: "orta", text: "Tartışmalarımızda seni en çok hangi sözlerim üzer?" },
  { id: "td-020", type: "dogruluk", level: "orta", text: "Aslında gitmek istemediğin ama beni kırmamak için geldiğin bir davet oldu mu?" },
  { id: "td-021", type: "dogruluk", level: "orta", text: "Bugün benim hakkımda aklından geçen ama söylemediğin bir düşünce ne?" },
  { id: "td-022", type: "dogruluk", level: "orta", text: "Birlikte yapmayı planlayıp hâlâ yapmadığımız şeylerden en çok hangisini özlüyorsun?" },

  // --- Doğruluk: Cesur ---
  { id: "td-023", type: "dogruluk", level: "cesur", text: "Beni sevdiğini ilk fark ettiğin an neydi?" },
  { id: "td-024", type: "dogruluk", level: "cesur", text: "İlişkimizde seni en çok üzen ne oldu?" },
  { id: "td-025", type: "dogruluk", level: "cesur", text: "Benimle ilgili en büyük korkun nedir?" },
  { id: "td-026", type: "dogruluk", level: "cesur", text: "Geleceğe dair benimle kurduğun en büyük hayalin ne?" },
  { id: "td-027", type: "dogruluk", level: "cesur", text: "Bir tartışmada seni en çok inciten cümlem neydi?" },
  { id: "td-028", type: "dogruluk", level: "cesur", text: "Hiç benim için sessizce ağladığın bir an oldu mu?" },
  { id: "td-029", type: "dogruluk", level: "cesur", text: "Aşkın ne olduğunu ilk kez ne zaman anladın?" },
  { id: "td-030", type: "dogruluk", level: "cesur", text: "Benimle tanışmasaydın hayatında ne eksik kalırdı?" },
  { id: "td-031", type: "dogruluk", level: "cesur", text: "Bu ilişkide kendinden ne kadarını değiştirdin, kendin kalabildin mi?" },
  { id: "td-032", type: "dogruluk", level: "cesur", text: "Sence bizim en büyük gücümüz ne, en büyük sınavımız ne olur?" },
  { id: "td-033", type: "dogruluk", level: "cesur", text: "Bana bugüne kadar söylemekte en çok zorlandığın gerçek neydi?" },

  // --- Cesaret: Hafif ---
  { id: "td-034", type: "cesaret", level: "hafif", text: "En sevdiğin şarkıyı bana bir dans gösterisiyle söyle." },
  { id: "td-035", type: "cesaret", level: "hafif", text: "En komik çocukluk anını canlı canlı, abartılı detaylarla anlat." },
  { id: "td-036", type: "cesaret", level: "hafif", text: "Birbirimizin gözlerine 30 saniye boyunca sessizce bakalım." },
  { id: "td-037", type: "cesaret", level: "hafif", text: "Bir dakika boyunca en abartılı sözlerle beni öv." },
  { id: "td-038", type: "cesaret", level: "hafif", text: "Beni en sevdiğin halimle ya da en sinir bozucu halimle taklit et." },
  { id: "td-039", type: "cesaret", level: "hafif", text: "Telefonunda en son çektiğin fotoğrafı göster ve hikâyesini anlat." },
  { id: "td-040", type: "cesaret", level: "hafif", text: "Ağzımdan çıkmış gibi bana bir iltifat et: ben olsam sana ne derdim?" },
  { id: "td-041", type: "cesaret", level: "hafif", text: "Başrollerinde ikimizin olduğu bir masal anlat, sonu mutlu bitmek zorunda." },
  { id: "td-042", type: "cesaret", level: "hafif", text: "En ciddi yüz ifadenle bana en tatlı cümleyi söyle, gülmen yasak." },
  { id: "td-043", type: "cesaret", level: "hafif", text: "Bir sonraki buluşmamız için kulağıma gizli bir plan fısılda." },
  { id: "td-044", type: "cesaret", level: "hafif", text: "Bir hayvan seç ve hiç konuşmadan hareketlerle canlandır, ben bulmaya çalışayım." },

  // --- Cesaret: Orta ---
  { id: "td-045", type: "cesaret", level: "orta", text: "Yarın sabah bana gönderilmek üzere bir sesli aşk mesajı kaydet, şimdi dinleyelim." },
  { id: "td-046", type: "cesaret", level: "orta", text: "İlk buluşmamızı tiyatro sahnesi gibi canlandır, bu sefer sen beni oynuyorsun." },
  { id: "td-047", type: "cesaret", level: "orta", text: "Gözlerini kapat ve sadece ellerini kullanarak yastığın altına sakladığım şeyi bul." },
  { id: "td-048", type: "cesaret", level: "orta", text: "Bir şarkı seç ve hiç konuşmadan sadece hareketlerle anlat, ben tahmin edeyim." },
  { id: "td-049", type: "cesaret", level: "orta", text: "Beni bir opera sanatçısı coşkusuyla, abartılı bir aryayla methet." },
  { id: "td-050", type: "cesaret", level: "orta", text: "Hayatını 60 saniyelik bir film fragmanı gibi anlat, ses efektleri serbest." },
  { id: "td-051", type: "cesaret", level: "orta", text: "Birbirimizin telefonundaki notlar uygulamasına gizlice bir aşk notu bırak, sonra okuyalım." },
  { id: "td-052", type: "cesaret", level: "orta", text: "En sevdiğin yemeği sessiz film gibi canlandır, ben tahmin edeyim." },
  { id: "td-053", type: "cesaret", level: "orta", text: "Bana favori şarkında üç dans hareketi öğret, sonra birlikte deneyelim." },
  { id: "td-054", type: "cesaret", level: "orta", text: "Birbirimize aynı anda bir iltifat edelim, önce gülümseyen bir görev üstlenir." },
  { id: "td-055", type: "cesaret", level: "orta", text: "En çılgın hayalini el kol hareketleriyle canlandır, ben tahmin edeyim." },

  // --- Cesaret: Cesur ---
  { id: "td-056", type: "cesaret", level: "cesur", text: "Bir dakika boyunca el ele tutuşup gözlerimizin içine bakalım, sonra hislerini tek cümleyle itiraf et." },
  { id: "td-057", type: "cesaret", level: "cesur", text: "Gözlerin kapalıyken sadece ellerime dokunarak beni tanımaya çalış ve ne hissettiğini anlat." },
  { id: "td-058", type: "cesaret", level: "cesur", text: "Kulağıma fısıldayarak en içten dileğini söyle." },
  { id: "td-059", type: "cesaret", level: "cesur", text: "Bana söylemek istediğin ama cesaret edemediğin cümleyi şimdi yüksek sesle söyle." },
  { id: "td-060", type: "cesaret", level: "cesur", text: "Bir dakika boyunca hiç konuşmadan sarıl ve kalbimin ritmini dinle." },
  { id: "td-061", type: "cesaret", level: "cesur", text: "Birbirimize karşılıklı en çok sevdiğimiz üç şeyi söyleyelim, hiçbir şey saklamak yok." },
  { id: "td-062", type: "cesaret", level: "cesur", text: "Beni ilk gördüğün günü yeniden canlandır: o günkü sesinle, heyecanınla anlat." },
  { id: "td-063", type: "cesaret", level: "cesur", text: "Roller değişsin: bir dakika boyunca sen ben ol ve bana en sevdiğim cümlelerimi söyle." },
  { id: "td-064", type: "cesaret", level: "cesur", text: "Bir sonraki özel günümüz için bana bir söz ver ve bunu küçük bir törenle duyur." },
  { id: "td-065", type: "cesaret", level: "cesur", text: "Ömrümüzün sonuna kadar sürmesini istediğin bir geleneği öner ve ilkini hemen başlat." },
  { id: "td-066", type: "cesaret", level: "cesur", text: "Birbirimize aynı anda 'seni seviyorum' diyelim, önce söyleyen bir ödül seçecek." },
];

// ---------- Hangisini Seçerdin ----------
// Hem absürt hem düşündüren ikilemler; seçenekler kısa ve dengelidir.

export const WOULD_YOU_RATHER: WouldYouRatherItem[] = [
  { id: "wr-001", optionA: "Bir ömür boyu sadece kahvaltı yemek", optionB: "Bir ömür boyu sadece akşam yemeği yemek" },
  { id: "wr-002", optionA: "Hayatından kahve çıksın", optionB: "Hayatından çay çıksın" },
  { id: "wr-003", optionA: "Bütün tatiller deniz kenarında geçsin", optionB: "Bütün tatiller dağ başında geçsin" },
  { id: "wr-004", optionA: "Uçabilmek", optionB: "İstediğin yere ışınlanabilmek" },
  { id: "wr-005", optionA: "Zihinleri okuyabilmek", optionB: "Geleceği görebilmek" },
  { id: "wr-006", optionA: "Bir yıl boyunca telefonsuz kalmak", optionB: "Bir yıl boyunca tatlısız kalmak" },
  { id: "wr-007", optionA: "Her sabah 05.00'te uyanmak", optionB: "Her gece 02.00'de yatmak" },
  { id: "wr-008", optionA: "Bir ömür boyu sokak lezzetleri", optionB: "Bir ömür boyu şık restoranlar" },
  { id: "wr-009", optionA: "Kalabalık bir dost çevresi", optionB: "Az ama derin birkaç dost" },
  { id: "wr-010", optionA: "Bir daha hiç film izleyememek", optionB: "Bir daha hiç müzik dinleyememek" },
  { id: "wr-011", optionA: "İnternetsiz bir dünya", optionB: "Çikolatasız bir dünya" },
  { id: "wr-012", optionA: "Bir ömür aynı şehirde yaşamak", optionB: "Her yıl farklı bir şehirde yaşamak" },
  { id: "wr-013", optionA: "Tatlı dilli ama unutkan bir sevgili", optionB: "Az konuşan ama hiçbir şeyi unutmayan bir sevgili" },
  { id: "wr-014", optionA: "Hiç hasta olmamak", optionB: "Hiç yorulmamak" },
  { id: "wr-015", optionA: "Bir seferde 10 milyon kazanmak", optionB: "Ömür boyu her ay 20 bin kazanmak" },
  { id: "wr-016", optionA: "Sevdiğine her gün bir çiçek almak", optionB: "Sevdiğine her gün el yazısıyla not yazmak" },
  { id: "wr-017", optionA: "Kışın evde çorba ve film gecesi", optionB: "Yazın balkonda karpuz ve sohbet" },
  { id: "wr-018", optionA: "Hiç tatil yapamamak", optionB: "Ömür boyu sadece aynı yere tatile gitmek" },
  { id: "wr-019", optionA: "Sonsuz enerji", optionB: "Sonsuz sabır" },
  { id: "wr-020", optionA: "Yavaş ama huzurlu bir hayat", optionB: "Hızlı ama heyecanlı bir hayat" },
  { id: "wr-021", optionA: "Bir sabah yeni bir dile uyanmak", optionB: "Bir sabah yeni bir enstrüman çalmayı bilmek" },
  { id: "wr-022", optionA: "Hiç sinemaya gidememek", optionB: "Hiç konsere gidememek" },
  { id: "wr-023", optionA: "Ebedi gençlik", optionB: "Ebedi zenginlik" },
  { id: "wr-024", optionA: "Sadece yazı yaşamak", optionB: "Sadece kışı yaşamak" },
  { id: "wr-025", optionA: "Evde sakin bir film gecesi", optionB: "Şehirde görkemli bir gece" },
  { id: "wr-026", optionA: "Aynı şehirde yaşayıp az görüşmek", optionB: "Ayrı şehirlerde yaşayıp her hafta sonu buluşmak" },
  { id: "wr-027", optionA: "Sevdiğinle aynı iş yerinde çalışmak", optionB: "Sevdiğinle tamamen farklı alanlarda çalışmak" },
  { id: "wr-028", optionA: "Romantik bir tatil", optionB: "Macera dolu bir tatil" },
  { id: "wr-029", optionA: "Sessiz ve sakin bir ev", optionB: "Hiç susmayan, misafir dolu bir ev" },
  { id: "wr-030", optionA: "Güzel bir şarkıyla uyanmak", optionB: "Taze kahvaltı kokusuyla uyanmak" },
  { id: "wr-031", optionA: "Dünyanın en iyi aşçısı olmak", optionB: "Dünyanın en iyi dansçısı olmak" },
  { id: "wr-032", optionA: "Zamanda geriye gitmek", optionB: "Zamanda ileriye gitmek" },
  { id: "wr-033", optionA: "Ünlü ama yorgun olmak", optionB: "Sessiz ama huzurlu olmak" },
  { id: "wr-034", optionA: "Kışın kar manzaralı bir dağ evi", optionB: "Yazın deniz kenarında bir bungalov" },
  { id: "wr-035", optionA: "İkimiz de sabah insanı olmak", optionB: "İkimiz de gece insanı olmak" },
  { id: "wr-036", optionA: "Telefonu sonsuza dek bırakmak", optionB: "Tatili sonsuza dek bırakmak" },
  { id: "wr-037", optionA: "Sahilde uzun bir gün batımı yürüyüşü", optionB: "Şehirde dolu dolu bir müze turu" },
  { id: "wr-038", optionA: "Hep aynı favori mekânda buluşmak", optionB: "Her seferinde yeni bir mekân keşfetmek" },
];

// ---------- Kim Daha Çok ----------
// Türk günlük hayatından tanıdık ve komik durumlar.

export const MOST_LIKELY: MostLikelyItem[] = [
  { id: "ml-001", text: "İkimizden hangisi yolda kaybolur?" },
  { id: "ml-002", text: "İkimizden hangisi markete 'bir şey almayacağım' der ve sepeti doldurur?" },
  { id: "ml-003", text: "İkimizden hangisi filmi ilk on dakikada uyuyakalır?" },
  { id: "ml-004", text: "İkimizden hangisi alarmı beş kez erteler?" },
  { id: "ml-005", text: "İkimizden hangisi valizi son gece yarısı hazırlar?" },
  { id: "ml-006", text: "İkimizden hangisi menüye on beş dakika bakıp yine her zaman aldığı yemeği söyler?" },
  { id: "ml-007", text: "İkimizden hangisi yolda kedi görünce durur?" },
  { id: "ml-008", text: "İkimizden hangisi 'beş dakikada hazırım' der ve kırk beş dakika sonra çıkar?" },
  { id: "ml-009", text: "İkimizden hangisi merakına yenilip dizinin finalinin spoilerını okur?" },
  { id: "ml-010", text: "İkimizden hangisi uzun bir yolculukta ilk uyuyakalır?" },
  { id: "ml-011", text: "İkimizden hangisi hesap öderken cüzdanını evde bıraktığını fark eder?" },
  { id: "ml-012", text: "İkimizden hangisi tatilde en erken uyanır?" },
  { id: "ml-013", text: "İkimizden hangisi gittiği her yerde bir tanıdıkla karşılaşır?" },
  { id: "ml-014", text: "İkimizden hangisi annesini her gün arar?" },
  { id: "ml-015", text: "İkimizden hangisi yemeğin fotoğrafını çekmeden yiyemez?" },
  { id: "ml-016", text: "İkimizden hangisi ayın sonunu zor kurtarır?" },
  { id: "ml-017", text: "İkimizden hangisi 'sana bir şey demeyeceğim' der ve beş dakika sonra söyler?" },
  { id: "ml-018", text: "İkimizden hangisi 'kapıyı kilitledim mi' diye merdivenden geri iner?" },
  { id: "ml-019", text: "İkimizden hangisi yeni taşınılan mahallede ilk gün komşularla kaynaşır?" },
  { id: "ml-020", text: "İkimizden hangisi misafire asla elini boş gitmez?" },
  { id: "ml-021", text: "İkimizden hangisi bayram sabahı evde en erken kalkan olur?" },
  { id: "ml-022", text: "İkimizden hangisi çayı en güzel demler?" },
  { id: "ml-023", text: "İkimizden hangisi trafikte klaksonla konuşur?" },
  { id: "ml-024", text: "İkimizden hangisi maç izlerken hakeme ve teknik direktöre bağırır?" },
  { id: "ml-025", text: "İkimizden hangisi gece iki buçukta hâlâ telefonda dolaşır?" },
  { id: "ml-026", text: "İkimizden hangisi 'son bir video' der ve tam bir saat telefonda kaybolur?" },
  { id: "ml-027", text: "İkimizden hangisi çamaşırları kusursuz katlar?" },
  { id: "ml-028", text: "İkimizden hangisi yeni yıl kararlarını ocak bitmeden bırakır?" },
  { id: "ml-029", text: "İkimizden hangisi evdeki örümceği bardakla dışarı çıkarır?" },
  { id: "ml-030", text: "İkimizden hangisi 'hiç üzülmedim' der ama sessizce üzülür?" },
  { id: "ml-031", text: "İkimizden hangisi hediye alışverişini hep son güne bırakır?" },
  { id: "ml-032", text: "İkimizden hangisi havalimanına geç kalır ve uçağa son anda yetişir?" },
  { id: "ml-033", text: "İkimizden hangisi yol sormak yerine kendi bildiği yoldan gider?" },
  { id: "ml-034", text: "İkimizden hangisi bana video gönderip 'izledin mi' diye takip eder?" },
  { id: "ml-035", text: "İkimizden hangisi bir şeyi kırdığında birkaç gün saklamaya çalışır?" },
  { id: "ml-036", text: "İkimizden hangisi restoranda garsona eksiksiz ve detaylı bir sipariş verir?" },
  { id: "ml-037", text: "İkimizden hangisi düğünde ilk dans pistine çıkar?" },
  { id: "ml-038", text: "İkimizden hangisi faturayı son gün son saatte öder?" },
];
