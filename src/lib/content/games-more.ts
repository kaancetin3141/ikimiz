// "İkimiz" — Date Point ikinci dalga oyun içerikleri
// Sinir Krizi, Kaç Kızarsın, Utanır mısın, Aldatmak mı, 5-4-3-2-1,
// Çiz Bakalım, Tier List, Cevabını Tahmin Et, Bilgi Yarışması,
// Burç Uyumu, Erkeklerin/Kadınların Bilemeyeceği Şeyler

import type {
  ChallengeMode,
  DrawCategory,
  GuessPackDef,
  GuessQuestion,
  KnowledgeWorld,
  ToleranceItem,
  TolerancePackDef,
  TierCategory,
  TriviaCategory,
  ZodiacSign,
} from "./types";

// ---------- Sinir Krizi mi? Biter mi? ----------

export const SINIR_KRIZI_PACKS: TolerancePackDef[] = [
  { id: "flort", title: "Flört", art: "lale", desc: "Tanışma döneminde sabır sınırı" },
  { id: "sevgili", title: "Sevgili", art: "cift", desc: "İlişkinin ortalama gündemi" },
  { id: "ayni-ev", title: "Aynı Ev", art: "ev", desc: "Bir çatı altında dayanma gücü" },
  { id: "aile", title: "Aile & Çevre", art: "aile", desc: "Aile ve arkadaş sınırları" },
];

export const SINIR_KRIZI_ITEMS: ToleranceItem[] = [
  // Flört
  { id: "sk-001", pack: "flort", text: "İlk buluşmadan sonra üç gün boyunca hiç yazmıyor" },
  { id: "sk-002", pack: "flort", text: "İlk buluşmada hesabı bölüştürmeyi bile önermiyor, sırtını komple sana yıkıyor" },
  { id: "sk-003", pack: "flort", text: "Her buluşma teklifini 'akşam hadi çıkalım' diye 23:00'te yapıyor" },
  { id: "sk-004", pack: "flort", text: "Flört aşamasında 'seni çok seviyorum' diyor" },
  { id: "sk-005", pack: "flort", text: "İlk hafta seni ailesine tanıştırmak istiyor" },
  { id: "sk-006", pack: "flort", text: "Buluşmalarda hep aynı yere gidiyoruz diye hiç plan yapmıyor" },
  { id: "sk-007", pack: "flort", text: "Mesajlarına dakikalar içinde cevap veriyor ama sesli aramayı reddediyor" },
  { id: "sk-008", pack: "flort", text: "Tanışalı iki hafta olmuş, sana 'geleceğimiz' diye bahsediyor" },
  { id: "sk-009", pack: "flort", text: "İlk buluşmada telefonunu masaya ters çevirip seninle ilgileniyor" },
  { id: "sk-010", pack: "flort", text: "Üçüncü buluşmada bir daha görüşmemek için 'boş zamanımda bakarız' diyor" },

  // Sevgili
  { id: "sk-011", pack: "sevgili", text: "Kavgada 'sen hep böyle davranıyorsun' diye genellemeye geçiyor" },
  { id: "sk-012", pack: "sevgili", text: "Doğum gününde tek bir hediye alıyor ama onu harika seçiyor" },
  { id: "sk-013", pack: "sevgili", text: "Her kavga sonrası özür diliyor ama aynı hatayı ay içinde tekrarlıyor" },
  { id: "sk-014", pack: "sevgili", text: "Seni sürpriz bir yere götürüyorum diye hazırlıksız yakalıyor" },
  { id: "sk-015", pack: "sevgili", text: "Tartışma sırasında 'ben de senden sıkıldım' diyor" },
  { id: "sk-016", pack: "sevgili", text: "Buluşma planlarını son saatte iptal ediyor" },
  { id: "sk-017", pack: "sevgili", text: "Senin için aldığı her hediye için hesap tutuyor" },
  { id: "sk-018", pack: "sevgili", text: "Arkadaşlarına seninle ilgili özelleştirilmiş komik lakaplar takıyor" },
  { id: "sk-019", pack: "sevgili", text: "Bir kavga sırasında eski sevgilisini konuşturmaya başlıyor" },
  { id: "sk-020", pack: "sevgili", text: "Seni hiç kızgın görmemiş gibi davranıp 'ayıp, yumuşak ol' diyor" },

  // Aynı Ev
  { id: "sk-021", pack: "ayni-ev", text: "Kirayı her ay son gün aksatıyor" },
  { id: "sk-022", pack: "ayni-ev", text: "Lavabodaki bulaşıkları 'ertelenmiş suç' gibi biriktiriyor" },
  { id: "sk-023", pack: "ayni-ev", text: "Buzdolabındaki son dilimi yiyen her zaman o oluyor" },
  { id: "sk-024", pack: "ayni-ev", text: "Tuvaleti ılık suyla bile değil, kireç taşı kadar soğuk bırakıyor" },
  { id: "sk-025", pack: "ayni-ev", text: "Evi temizlerken her şeyi 'geçici' yere koyuyor, sonra bulamıyor" },
  { id: "sk-026", pack: "ayni-ev", text: "Çamaşırı katlamıyor, sandığa yığarak 'böyle duruyor' diyor" },
  { id: "sk-027", pack: "ayni-ev", text: "Gecenin üçünde uyuyakalmış telefonu şarjdan çekmeyi unutuyor" },
  { id: "sk-028", pack: "ayni-ev", text: "Evde tek kumandası olmayan televizyonu kontrol ediyor" },
  { id: "sk-029", pack: "ayni-ev", text: "Yemek siparişini seni sormadan veriyor, sonra 'içeriden bir şey de alırız' diyor" },
  { id: "sk-030", pack: "ayni-ev", text: "Kirayı ödedikten sonra 'bu ay sıkıntılıydı' diye bir hafta şikâyet ediyor" },

  // Aile & Çevre
  { id: "sk-031", pack: "aile", text: "Ailesi seninle ilgili kararları ona sormadan veriyor, o da uyuyor" },
  { id: "sk-032", pack: "aile", text: "Ailesi her bayram seni mutfağa sürgün ediyor, o hiç müdahale etmiyor" },
  { id: "sk-033", pack: "aile", text: "Arkadaş grubunda seninle ilgili özel şeyleri anlatıyor" },
  { id: "sk-034", pack: "aile", text: "Kardeşi ona 'kardeşim kız istemeye gidelim' deyince hemen ikna oluyor" },
  { id: "sk-035", pack: "aile", text: "En yakın arkadaşına her şeyi anlatıyor, sana anlattığından daha fazlasını" },
  { id: "sk-036", pack: "aile", text: "Aile yemeğinde seni hiç konuşturmadan konuyu kendisi kapatıyor" },
  { id: "sk-037", pack: "aile", text: "Ailesiyle her hafta sonu kalan planını sana söylemeden değiştiriyor" },
  { id: "sk-038", pack: "aile", text: "Senin ailenle ilgili küçük bir şikâyeti kendi ailesine iletiyor" },
  { id: "sk-039", pack: "aile", text: "Ailesi 'bu evlilik erken' diyince seni savunmak yerine susuyor" },
  { id: "sk-040", pack: "aile", text: "Çocuklarla ilgili kararları kuzenlerine soruyor, sana sormuyor" },
];

// ---------- Kaç Kızarsın? ----------

export const KAC_KIZARSIN_ITEMS: ToleranceItem[] = [
  { id: "kk-001", text: "Sana sormadan senin adına arkadaş grubundan çıkıyor" },
  { id: "kk-002", text: "Kıyafet seçimini beğenmeyip 'bence bu değil' diyor" },
  { id: "kk-003", text: "Doğum gününü ailesiyle kutluyor, seni sonradan arayıp anlatıyor" },
  { id: "kk-004", text: "Sana söylemeden tatil planı yapıyor, 'sürpriz' diye savunuyor" },
  { id: "kk-005", text: "Senin arabanla kaza yaptığını sana söylemeden tamirciye götürüyor" },
  { id: "kk-006", text: "Sosyal medya şifreni öğrenip mesajlarına bakıyor" },
  { id: "kk-007", text: "Aile ziyaretinde annene beni eleştirip laf sokuyor" },
  { id: "kk-008", text: "İkramı hep ona göre seçiyor: 'bence şunu yiyeceksin' diyor" },
  { id: "kk-009", text: "Kavgadan sonra bir hafta 'beni aradı' demeden sessiz kalıyor" },
  { id: "kk-010", text: "Alışverişte aldığı şeyi sana söylemeden iade ediyor" },
  { id: "kk-011", text: "Arkadaş grubunda seni takma adla anıp herkesin önünde kullanıyor" },
  { id: "kk-012", text: "Senin için hazırladığı sürprizi ilk etapta seni suçlu hissettiriyor" },
  { id: "kk-013", text: "Sana vereceği hediye için kartı yazmayı son saniyeye bırakıyor" },
  { id: "kk-014", text: "Aile toplantısında seni 'sonradan görme' diye takdim ediyor" },
  { id: "kk-015", text: "Onu kızdıran bir şeyi sana söyleyip 'sen yaptın' diyor" },
  { id: "kk-016", text: "Seninle konuşmak yerine arkadaşlarına danışıp onlardan gelen cevabı sana aktarıyor" },
  { id: "kk-017", text: "Kanka buluşmasında seni kızartacak bir şaka yapıyor" },
  { id: "kk-018", text: "Beraber bakmayı planladığınız diziyi arkadaşlarıyla bitiriyor" },
];

// ---------- Utanır mısın? ----------

export const UTANIR_MISIN_ITEMS: ToleranceItem[] = [
  { id: "ut-001", text: "Kalabalık bir AVM'nin ortasında sana 'SENİ ÇOK SEVİYORUM' diye bağırır" },
  { id: "ut-002", text: "Aile yemeğinde annene 'anneciğim' diye seslenir" },
  { id: "ut-003", text: "Düğünde sahnede mikrafonu alıp sana türkü söyler" },
  { id: "ut-004", text: "Trafikte diğer arabalara 'şuna bakın, hayatımın aşkı' diye kendini tanıtır" },
  { id: "ut-005", text: "Seni her yere 'kuzum' diye çağırır, garsonlar bile öğrenir" },
  { id: "ut-006", text: "Senin için özel bir kısa film çeker ve Instagram'da paylaşır" },
  { id: "ut-007", text: "Havalimanı çıkışında sana koşarak gelir, salona sarılır" },
  { id: "ut-008", text: "Seninle tartışırken bile 'güzelim' diye hitap etmeye devam eder" },
  { id: "ut-009", text: "Doğum gününde bütün arkadaşlarını toplar, senin için konuşma yapar" },
  { id: "ut-010", text: "Bütün sosyal medya hesaplarının profil fotosu seni gösterir" },
  { id: "ut-011", text: "Kına gecesinde gelinlik kıyafetini giyip halaya katılır" },
  { id: "ut-012", text: "Restoranda yediğin her yemeği 'aşkım da yesin' diye kendi kaşığını uzatır" },
  { id: "ut-013", text: "Mağazada 'bunlar sana yakışır' diye seninle kadın erkek oranlı kıyafet seçer" },
  { id: "ut-014", text: "Toplu taşımada senin için şarkı söyler, herkes dinler" },
  { id: "ut-015", text: "İş yerinin kapısına 'buradaki en iyi çalışan sevgilimin' diye yazı asar" },
  { id: "ut-016", text: "Trafikte durunca camı açıp sana jest yapar, arkanızdaki kamyon kornaya basar" },
];

// ---------- Aldatmak mı? Değil mi? ----------

export const ALDATMAK_ITEMS: ToleranceItem[] = [
  { id: "al-001", text: "Eski sevgilisine 'iyi geceler' mesajı atıyor" },
  { id: "al-002", text: "Kendi telefonunda sana ait hiçbir fotoğrafı silmiş" },
  { id: "al-003", text: "Tinder uygulamasını 'arkadaş bulmak için' hâlâ yüklü tutuyor" },
  { id: "al-004", text: "Başka biriyle sinema biletini paylaşmış, sana söylemeden" },
  { id: "al-005", text: "Sosyal medyada yeni takip ettiği kişileri sana gizliyor" },
  { id: "al-006", text: "Bir tanıdığıyla 'iş için' tek başına akşam yemeğine gidiyor" },
  { id: "al-007", text: "Sevgilisinin fotoğrafını başka birine 'bana bir şey demiyor' diye göndermiş" },
  { id: "al-008", text: "Mesajlarını okudum bilgisini sana karşı kapalı tutuyor" },
  { id: "al-009", text: "Bir arkadaşına 'seni ondan daha çok seviyorum' demiş" },
  { id: "al-010", text: "Eski sevgilisiyle ortak bir fotoğrafta yan yana duruyor" },
  { id: "al-011", text: "Başka biriyle 'canlı yayın' izlerken kalp göndermiş" },
  { id: "al-012", text: "İlk tanıştığı kişinin numarasını hâlâ telefonunda saklıyor" },
];

// ---------- 5-4-3-2-1 Sevgili Challenge ----------

export const CHALLENGE_MODES: ChallengeMode[] = [
  {
    id: "romantik",
    title: "Romantik",
    art: "yuz-romantik",
    desc: "Kalbi ısıtan sorular, hız gerekiyor!",
    levels: [
      "Partnerinde en sevdiğin 5 şeyi söyle",
      "Beraber yapmak istediğin 4 şeyi say",
      "Sana söylendiğinde eriyen 3 kelime",
      "Kokusunu asla unutamayacağın 2 anı",
      "Henüz söylemediğin 1 söz",
    ],
  },
  {
    id: "cilveli",
    title: "Cilveli",
    art: "yuz-gozluk",
    desc: "Biraz laf, biraz bakış...",
    levels: [
      "Partnerinin sana dokunduğunda eridiğin 5 yer",
      "İlk öpücüğümüzden hatırladığın 4 detay",
      "Ona mesaj attığında beklemediğin 3 laf",
      "Onunla ilk defa kalp atışının hızlandığı 2 an",
      "Ona yapmak istediğin 1 cilve",
    ],
  },
  {
    id: "atesli",
    title: "Ateşli",
    art: "alev",
    desc: "Ter döktüren sorular, hızlı ol!",
    levels: [
      "Onun üzerinde en çok beğendiğin 5 şey",
      "Beraber geçirdiğiniz en ateşli 3 gecenin 4 ayrıntısı",
      "Onun sana dediği en etkileyici 2 cümle",
      "Onu en çok istediğin 1 an",
    ],
  },
  {
    id: "komik",
    title: "Komik",
    art: "yuz-kahkaha",
    desc: "Gülmekten süre bitecek!",
    levels: [
      "Partnerinin en komik 5 huyu",
      "Beraber güldüğünüz en saçma 4 an",
      "Partnerinin hayatında 3 takıntısı",
      "Onun yüzünden yaptığın 2 aptallık",
      "Ona söylenmemiş 1 itiraf",
    ],
  },
];

// ---------- Çiz Bakalım ----------

export const DRAW_CATEGORIES: DrawCategory[] = [
  {
    id: "kolay",
    title: "Kolay",
    art: "ayicik",
    words: ["Balon", "Ayakkabı", "Şemsiye", "Güneş", "Kitap", "Kalem", "Gözlük", "Saat", "Anahtar", "Çanta", "Yıldız", "Çiçek"],
  },
  {
    id: "eylem",
    title: "Eylemler",
    art: "kosu",
    words: ["Yüzme", "Dans etme", "Uçak binmek", "Halat çekme", "Basket atma", "Diş fırçalama", "Yemek pişirme", "Şarkı söyleme", "Kahve içme", "Kitap okuma"],
  },
  {
    id: "yemek",
    title: "Yemekler",
    art: "pizza",
    words: ["Pizza", "Hamburger", "Simit", "Karpuz", "Makarna", "Dondurma", "Kebap", "Mısır", "Baklava", "Patates kızartması"],
  },
  {
    id: "cift",
    title: "Çift Modu",
    art: "kalpler",
    words: ["İlk öpücük", "Kavga etmek", "Romantik akşam yemeği", "Sarmaş doluş uyumak", "Hediye vermek", "Trafikte el ele", "Sinema randevusu", "Plajda ayak izleri"],
  },
];

// ---------- Tier List İkilisi ----------

export const TIER_CATEGORIES: TierCategory[] = [
  {
    id: "tatli",
    title: "Tatlılar",
    art: "puding",
    items: ["Baklava", "Künefe", "Sütlaç", "Dondurma", "Profiterol", "Lokma", "Cheesecake", "Aşure"],
  },
  {
    id: "fastfood",
    title: "Fast Food",
    art: "burger",
    items: ["Hamburger", "Pizza", "Döner", "Lahmacun", "Tavuk şinitzel", "Islak hamburger", "Kumpir", "Tost"],
  },
  {
    id: "dizi",
    title: "Dizi Türleri",
    art: "tv",
    items: ["Komedi", "Gerilim", "Romantik", "Aksiyon", "Polisiye", "Bilim Kurgu", "Fantastik", "Belgesel"],
  },
  {
    id: "tatil",
    title: "Tatil Stili",
    art: "plaj",
    items: ["Deniz tatili", "Dağ evi", "Şehir turu", "Kamp", "Kaplıca", "Ada turu", "Festival", "Yurt gezisi"],
  },
];

// ---------- Cevabını Tahmin Et ----------

export const GUESS_PACKS: GuessPackDef[] = [
  { id: "yemek", title: "Yemek & Yaşam", art: "tabak", desc: "Günlük alışkanlıklar ve zevkler" },
  { id: "seyahat", title: "Seyahat", art: "ucak", desc: "Yol, tatil ve macera tercihleri" },
  { id: "iliski", title: "İlişki", art: "kalp", desc: "İkinize özel romantik kararlar" },
  { id: "vahsi", title: "Vahşi Kararlar", art: "timsah", desc: "Saçma senaryolar, ciddi cevaplar" },
];

export const GUESS_QUESTIONS: GuessQuestion[] = [
  // Yemek & Yaşam
  { id: "gq-001", pack: "yemek", question: "Hayatın boyunca tek bir yemeğe mahkûmsun. Hangisi?", options: ["Makarna", "Pilav", "Ekmek", "Çorba"] },
  { id: "gq-002", pack: "yemek", question: "Sadece bir tatlı yiyebilsen hangisini seçerdin?", options: ["Baklava", "Dondurma", "Sütlaç", "Çikolata"] },
  { id: "gq-003", pack: "yemek", question: "Sabah kalkınca ilk hangi içecek?", options: ["Çay", "Kahve", "Su", "Meyve suyu"] },
  { id: "gq-004", pack: "yemek", question: "Restoranda sipariş verirken hangi yöntemi uygularsın?", options: ["Menüde en pahalıyı seçerim", "Her zaman aynı şeyi söylerim", "Arkadaşımın yediğini isterim", "Garsona bırakırım"] },
  { id: "gq-005", pack: "yemek", question: "Buzdolabında sadece biri kalmış. Kim yer?", options: ["Ben yerim", "Partnerim yer", "Yarı yarıya böleriz", "İkimiz de yeriz sonra kavga ederiz"] },
  { id: "gq-006", pack: "yemek", question: "Bir hafta boyunca dışarıda yemek yasak. Ne yaparsın?", options: ["Yemek yapmayı öğrenirim", "Sadece hazır yemek yerim", "Ailemden yemeye giderim", "Yasak dinlemem"] },
  { id: "gq-007", pack: "yemek", question: "Kahvaltıda en vazgeçilmezin hangisi?", options: ["Peynir", "Yumurta", "Zeytin", "Reçel"] },
  { id: "gq-008", pack: "yemek", question: "Bir yemeği hayatın boyunca yememek zorunda olsan hangisinden vazgeçerdin?", options: ["Kokoreç", "Muz", "Ciğer", "Deniz mahsulü"] },

  // Seyahat
  { id: "gq-009", pack: "seyahat", question: "Tatilde sabah kaçta kalkarsın?", options: ["08:00'den önce", "10:00 civarı", "Öğleden sonra", "Ben tatilde uyanmam"] },
  { id: "gq-010", pack: "seyahat", question: "Bir tatil yerini ne kadar önceden planlarsın?", options: ["Aylar önceden", "Bir hafta önceden", "Son anda", "Plan yok, gelince bakarız"] },
  { id: "gq-011", pack: "seyahat", question: "Tatilde en çok neyi özlersin?", options: ["Deniz", "Dağ", "Yeni şehir gezmek", "Odalarda kalmak"] },
  { id: "gq-012", pack: "seyahat", question: "Uçakta koltuk seçimi: hangisi?", options: ["Koridor", "Pencere", "Orta", "Fark etmez"] },
  { id: "gq-013", pack: "seyahat", question: "Yurtdışına tek sefer gidebilsein nereye?", options: ["Japonya", "İtalya", "ABD", "İzlanda"] },
  { id: "gq-014", pack: "seyahat", question: "Tatildeki en büyük kabusun hangisi?", options: ["Trafik", "Kalitesiz otel", "Yanlış yeme", "Yağmur"] },
  { id: "gq-015", pack: "seyahat", question: "Otel mi, kamp mı, Airbnb mi?", options: ["Beş yıldızlı otel", "Kamp", "Airbnb", "Akrabada kalırım"] },
  { id: "gq-016", pack: "seyahat", question: "Uzun yol araba yolculuğunda senin rolün ne olur?", options: ["Şoför", "Yol gösterici", "Müzik DJ'i", "Uyuyakalan"] },

  // İlişki
  { id: "gq-017", pack: "iliski", question: "Özür dilemek için en uygun yöntem hangisi?", options: ["Yüz yüze konuşmak", "Uzun mesaj yazmak", "Sürpriz hediye", "Sırt sırt sarılma"] },
  { id: "gq-018", pack: "iliski", question: "Romantik bir akşam için ideal planın hangisi?", options: ["Evde film", "Restoranda yemek", "Sahilde yürüyüş", "Şehir dışına kaçamak"] },
  { id: "gq-019", pack: "iliski", question: "Hediye alırken neye öncelik verirsin?", options: ["Pratik kullanım", "Duygusal değer", "Fiyat/performans", "Sürpriz etkisi"] },
  { id: "gq-020", pack: "iliski", question: "Kavgada kim önce yumuşamalı?", options: ["Her zaman ben", "Her zaman o", "Kim haklıysa yumuşar", "Aynı anda yumuşarız"] },
  { id: "gq-021", pack: "iliski", question: "İlişkide en büyük kırmızı çizgin hangisi?", options: ["Yalan", "Kıskançlık", "İhmal", "Saygısızlık"] },
  { id: "gq-022", pack: "iliski", question: "Beraber ev tutarsanız ilk kavgan hangi konuda çıkar?", options: ["Bulaşık", "Kumanda", "Buzdolabı düzeni", "Isı ayarı"] },
  { id: "gq-023", pack: "iliski", question: "50. yılınızda ne yapmak istersin?", options: ["Aynı şehirde kalırız", "Dünya turuna çıkarız", "Torunlarla kızılderili kampı", "Sessiz bir köy evi"] },
  { id: "gq-024", pack: "iliski", question: "Partnerine her gün ne yaparsan mutlu olur?", options: ["İyi günler derim", "Sarılırım", "Çay koyarım", "Övgüde bulunurum"] },

  // Vahşi Kararlar
  { id: "gq-025", pack: "vahsi", question: "Zombi salgını çıktı. İlk hamlen ne olur?", options: ["Buzdolabını alıp kaçarım", "Silah ararım", "Beklerim, belki geçer", "Partnerimle uçak kaçırmaya çalışırım"] },
  { id: "gq-026", pack: "vahsi", question: "Bir ay boyunca sadece bir aletin kalsaydı hangisi?", options: ["Telefon", "Çakı", "Tencere", "Battaniye"] },
  { id: "gq-027", pack: "vahsi", question: "Kıyamet geliyor ama sadece bir şehir kurtuluyor. Hangisi?", options: ["İstanbul", "Ankara", "Rize", "Antalya"] },
  { id: "gq-028", pack: "vahsi", question: "Bir hayvanla konuşabilsen hangisiyle konuşurdun?", options: ["Kedi", "Köpek", "Papağan", "Fil"] },
  { id: "gq-029", pack: "vahsi", question: "Tek süper güç: hangisi?", options: ["Uçmak", "Görünmez olmak", "Zamanı durdurmak", "Telepati"] },
  { id: "gq-030", pack: "vahsi", question: "Bir yıldız gezegende yaşadığını düşünürsen nerede olur?", options: ["Deniz dibinde", "Ağaç evinde", "Gökdelen çatısında", "Mağarada"] },
  { id: "gq-031", pack: "vahsi", question: "İnsanlar günde sadece 2 saat uykuya mahkûm olsa ne yapardın?", options: ["Ekstra iş yapardım", "Film izlerdim", "Spor yapardım", "Uyumaya devam ederdim"] },
  { id: "gq-032", pack: "vahsi", question: "Trafik ışıkları kaldırılsa şehirde ne olur?", options: ["Düzen sağlanır", "Kaos olur", "İnsanlar uyum sağlar", "Ben evden çıkmam"] },
];

// ---------- Bilgi Yarışması ----------

export const TRIVIA_CATEGORIES: TriviaCategory[] = [
  {
    id: "genel",
    title: "Genel Kültür",
    art: "dunya",
    questions: [
      { q: "Türkiye'nin en kalabalık şehri hangisidir?", options: ["Ankara", "İstanbul", "İzmir", "Bursa"], answer: 1 },
      { q: "Dünyanın en büyük okyanusu hangisidir?", options: ["Atlantik", "Hint", "Pasifik", "Arktik"], answer: 2 },
      { q: "Mona Lisa tablosu hangi müzededir?", options: ["Louvre", "Prado", "Uffizi", "Tate"], answer: 0 },
      { q: "Türk lirasındaki en büyük banknot hangisidir?", options: ["100 TL", "200 TL", "500 TL", "50 TL"], answer: 1 },
      { q: "Güneş sistemine en yakın gezegen hangisidir?", options: ["Venüs", "Mars", "Merkür", "Dünya"], answer: 2 },
      { q: "Eiffel Kulesi hangi şehirdedir?", options: ["Londra", "Roma", "Paris", "Berlin"], answer: 2 },
      { q: "İnsan vücudundaki en büyük organ hangisidir?", options: ["Karaciğer", "Akciğer", "Deri", "Beyin"], answer: 2 },
      { q: "Nil Nehri hangi denize dökülür?", options: ["Akdeniz", "Kızıldeniz", "Atlas Okyanusu", "Hint Okyanusu"], answer: 0 },
      { q: "Türkiye kaç coğrafi bölgeye ayrılır?", options: ["5", "6", "7", "8"], answer: 2 },
      { q: "Işık hızı yaklaşık kaçtır?", options: ["300.000 km/s", "150.000 km/s", "1.000 km/s", "3.000 km/s"], answer: 0 },
    ],
  },
  {
    id: "dizi-film",
    title: "Dizi & Film",
    art: "klaket",
    questions: [
      { q: "GORA filminin yönetmeni kimdir?", options: ["Yılmaz Erdoğan", "Cem Yılmaz", "Recep İvedik", "Ata Demirer"], answer: 1 },
      { q: "'Babam ve Oğlum' filminde babayı kim canlandırır?", options: ["Çetin Tekindor", "Fikret Kuşkan", "Haluk Bilginer", "Erdal Beşikçioğlu"], answer: 1 },
      { q: "Leyla ile Mecnun dizisi hangi şehirde geçer?", options: ["İzmir", "Ankara", "İstanbul", "Bursa"], answer: 2 },
      { q: "Titanik filminin yönetmeni kimdir?", options: ["Steven Spielberg", "James Cameron", "Christopher Nolan", "Ridley Scott"], answer: 1 },
      { q: "Ezel dizisinde Ezel'i kim oynar?", options: ["Kenan İmirzalıoğlu", "Kıvanç Tatlıtuğ", "Burak Özçivit", "Murat Yıldırım"], answer: 0 },
      { q: "Hababam Sınıfı filminde okulun adı nedir?", options: ["Çamlıca Lisesi", "Hababam Koleji", "Çeşme Lisesi", "Var mıydı?"], answer: 1 },
      { q: "'Issız Adam' filminin yönetmeni kimdir?", options: ["Nuri Bilge Ceylan", "Ferzan Özpetek", "Çağan Irmak", "Yavuz Turgul"], answer: 2 },
      { q: "Avengers filminde Thanos hangi taşı ilk toplar?", options: ["Zaman Taşı", "Güç Taşı", "Uzay Taşı", "Akıl Taşı"], answer: 2 },
      { q: "Recep İvedik'in en sevdiği hayvan nedir?", options: ["Kedi", "Köpek", "Tavuk", "Fil"], answer: 2 },
      { q: "'Behzat Ç' dizisi hangi şehirde geçer?", options: ["İstanbul", "Ankara", "İzmir", "Adana"], answer: 1 },
    ],
  },
  {
    id: "tarih",
    title: "Tarih",
    art: "sutun",
    questions: [
      { q: "İstanbul hangi yıl fethedildi?", options: ["1453", "1492", "1071", "1299"], answer: 0 },
      { q: "Türkiye Cumhuriyeti hangi yıl kuruldu?", options: ["1919", "1920", "1923", "1924"], answer: 2 },
      { q: "Malazgirt Savaşı hangi yıl yapıldı?", options: ["1071", "1171", "1271", "1453"], answer: 0 },
      { q: "İlk Türk devleti hangisidir?", options: ["Hun Devleti", "Göktürk Kağanlığı", "Selçuklu", "Osmanlı"], answer: 0 },
      { q: "Kurtuluş Savaşı'nın başkomutanı kimdir?", options: ["Enver Paşa", "Mustafa Kemal Atatürk", "Fevzi Çakmak", "İsmet İnönü"], answer: 1 },
      { q: "Mimar Sinan'ın en ünlü eseri hangisidir?", options: ["Süleymaniye Camii", "Selimiye Camii", "Sultanahmet Camii", "Rüstem Paşa Camii"], answer: 0 },
      { q: "Fransız Devrimi hangi yılda oldu?", options: ["1789", "1799", "1776", "1804"], answer: 0 },
      { q: "İlk ay'a inen insan kimdir?", options: ["Yuri Gagarin", "Neil Armstrong", "Buzz Aldrin", "Michael Collins"], answer: 1 },
      { q: "Sina Savaşı hangi devletlerle yapıldı?", options: ["Osmanlı - Rusya", "Osmanlı - Yunanistan", "Osmanlı - İngiltere", "Osmanlı - İtalya"], answer: 3 },
      { q: "Atatürk'ün 'Nutuk' eseri ne zaman okundu?", options: ["1927", "1923", "1930", "1935"], answer: 0 },
    ],
  },
  {
    id: "coğrafya",
    title: "Coğrafya",
    art: "harita",
    questions: [
      { q: "Türkiye'nin en yüksek dağı hangisidir?", options: ["Erciyes", "Ağrı", "Uludağ", "Kaçkar"], answer: 1 },
      { q: "Dünyanın en kalabalık ülkesi hangisidir?", options: ["Çin", "Hindistan", "ABD", "Endonezya"], answer: 1 },
      { q: "Türkiye'nin en büyük gölü hangisidir?", options: ["Tuz Gölü", "Van Gölü", "Beyşehir Gölü", "Eğirdir Gölü"], answer: 1 },
      { q: "Hangi şehir iki kıtada yer alır?", options: ["İzmir", "Antalya", "İstanbul", "Adana"], answer: 2 },
      { q: "Amazon Ormanları hangi kıtadadır?", options: ["Afrika", "Güney Amerika", "Asya", "Avustralya"], answer: 1 },
      { q: "Türkiye'nin en uzun nehri hangisidir?", options: ["Kızılırmak", "Sakarya", "Fırat", "Yeşilırmak"], answer: 0 },
      { q: "Sahra Çölü hangi kıtadadır?", options: ["Asya", "Afrika", "Avustralya", "Güney Amerika"], answer: 1 },
      { q: "Kapadokya hangi şehirdedir?", options: ["Kayseri", "Nevşehir", "Niğde", "Aksaray"], answer: 1 },
      { q: "Dünyanın en uzun nehri hangisidir?", options: ["Nil", "Amazon", "Yangtze", "Tuna"], answer: 1 },
      { q: "Türkiye'nin en batıdaki şehri hangisidir?", options: ["Edirne", "Çanakkale", "İzmir", "Muğla"], answer: 0 },
    ],
  },
  {
    id: "spor",
    title: "Spor",
    art: "top",
    questions: [
      { q: "Türkiye Süper Lig'de en çok şampiyon olan takım hangisidir?", options: ["Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor"], answer: 0 },
      { q: "FIFA Dünya Kupası kaç yılda bir düzenlenir?", options: ["2", "3", "4", "5"], answer: 2 },
      { q: "Basketbolda bir takım sahada kaç oyuncu oynar?", options: ["4", "5", "6", "7"], answer: 1 },
      { q: "2022 Dünya Kupası'nı hangi ülke kazandı?", options: ["Fransa", "Brezilya", "Arjantin", "Almanya"], answer: 2 },
      { q: "Olimpiyat Oyunları kaç yılda bir yapılır?", options: ["2", "3", "4", "5"], answer: 2 },
      { q: "Türkiye'nin en çok UEFA kupası kazanan takımı hangisidir?", options: ["Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor"], answer: 0 },
      { q: "Futbolda penaltı mesafesi kaç metredir?", options: ["9 metre", "11 metre", "12 metre", "16 metre"], answer: 1 },
      { q: "Formula 1'de en çok şampiyon olan sürücü kimdir?", options: ["Michael Schumacher", "Lewis Hamilton", "Ayrton Senna", "Max Verstappen"], answer: 1 },
      { q: "Voleybolda bir set kaç puandır?", options: ["15", "21", "25", "30"], answer: 2 },
      { q: "Türkiye'nin Eurovision'da birincilik kazandığı şarkı hangisidir?", options: ["Dinle", "Everyway That I Can", "For Your Eyes Only", "Suç Bende"], answer: 1 },
    ],
  },
];

// ---------- Burç Uyumu ----------

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { id: "koc", name: "Koç", art: "burc-koc", element: "ates", traits: "Cesur, öncü, sabırsız" },
  { id: "boga", name: "Boğa", art: "burc-boga", element: "toprak", traits: "Kararlı, sadık, inatçı" },
  { id: "ikizler", name: "İkizler", art: "burc-ikizler", element: "hava", traits: "Meraklı, esnek, konuşkan" },
  { id: "yengec", name: "Yengeç", art: "burc-yengec", element: "su", traits: "Sevgi dolu, koruyucu, duygusal" },
  { id: "aslan", name: "Aslan", art: "burc-aslan", element: "ates", traits: "Bereketli, özgüvenli, gösterişli" },
  { id: "basak", name: "Başak", art: "burc-basak", element: "toprak", traits: "Analitik, titiz, yardımsever" },
  { id: "terazi", name: "Terazi", art: "burc-terazi", element: "hava", traits: "Dengeli, zarif, uzlaşmacı" },
  { id: "akrep", name: "Akrep", art: "burc-akrep", element: "su", traits: "Tutkulu, derin, kıskanç" },
  { id: "yay", name: "Yay", art: "burc-yay", element: "ates", traits: "Özgür, iyimser, maceracı" },
  { id: "oglak", name: "Oğlak", art: "burc-oglak", element: "toprak", traits: "Disiplinli, hedefli, ciddi" },
  { id: "kova", name: "Kova", art: "burc-kova", element: "hava", traits: "Yaratıcı, bağımsız, ilginç" },
  { id: "balik", name: "Balık", art: "burc-balik", element: "su", traits: "Hayalperest, şefkatli, hassas" },
];

// Uyum matrisi (0-100). Yarıçap, Kova'ya kadar olan satırlar; matris simetriktir.
// Satır sırası: Koç, Boğa, İkizler, Yengeç, Aslan, Başak, Terazi, Akrep, Yay, Oğlak, Kova
export const ZODIAC_COMPAT: Record<string, Record<string, number>> = {
  koc: { koc: 72, boga: 58, ikizler: 85, yengec: 62, aslan: 90, basak: 55, terazi: 82, akrep: 60, yay: 92, oglak: 52, kova: 84, balik: 64 },
  boga: { koc: 58, boga: 76, ikizler: 60, yengec: 88, aslan: 62, basak: 91, terazi: 66, akrep: 90, yay: 55, oglak: 89, kova: 61, balik: 87 },
  ikizler: { koc: 85, boga: 60, ikizler: 74, yengec: 63, aslan: 88, basak: 58, terazi: 90, akrep: 61, yay: 87, oglak: 56, kova: 92, balik: 65 },
  yengec: { koc: 62, boga: 88, ikizler: 63, yengec: 78, aslan: 64, basak: 86, terazi: 60, akrep: 93, yay: 58, oglak: 87, kova: 57, balik: 94 },
  aslan: { koc: 90, boga: 62, ikizler: 88, yengec: 64, aslan: 80, basak: 61, terazi: 86, akrep: 66, yay: 93, oglak: 58, kova: 76, balik: 59 },
  basak: { koc: 55, boga: 91, ikizler: 58, yengec: 86, aslan: 61, basak: 79, terazi: 62, akrep: 88, yay: 57, oglak: 92, kova: 60, balik: 85 },
  terazi: { koc: 82, boga: 66, ikizler: 90, yengec: 60, aslan: 86, basak: 62, terazi: 75, akrep: 63, yay: 84, oglak: 59, kova: 89, balik: 68 },
  akrep: { koc: 60, boga: 90, ikizler: 61, yengec: 93, aslan: 66, basak: 88, terazi: 63, akrep: 82, yay: 56, oglak: 91, kova: 58, balik: 92 },
  yay: { koc: 92, boga: 55, ikizler: 87, yengec: 58, aslan: 93, basak: 57, terazi: 84, akrep: 56, yay: 77, oglak: 60, kova: 88, balik: 62 },
  oglak: { koc: 52, boga: 89, ikizler: 56, yengec: 87, aslan: 58, basak: 92, terazi: 59, akrep: 91, yay: 60, oglak: 81, kova: 63, balik: 86 },
  kova: { koc: 84, boga: 61, ikizler: 92, yengec: 57, aslan: 76, basak: 60, terazi: 89, akrep: 58, yay: 88, oglak: 63, kova: 73, balik: 65 },
  balik: { koc: 64, boga: 87, ikizler: 65, yengec: 94, aslan: 59, basak: 85, terazi: 68, akrep: 92, yay: 62, oglak: 86, kova: 65, balik: 71 },
};

export function zodiacScore(a: string, b: string): number {
  return ZODIAC_COMPAT[a]?.[b] ?? ZODIAC_COMPAT[b]?.[a] ?? 50;
}

// ---------- Erkeklerin/Kadınların Bilemeyeceği Şeyler ----------

export const KNOWLEDGE_WORLDS: KnowledgeWorld[] = [
  {
    id: "kadin-dunyasi",
    title: "Kadınlar Dünyası",
    art: "ruj",
    desc: "Partnerin bu şeyleri biliyor mu? Sen göster, o açıkla, sen hakem ol.",
    items: [
      "Fondöten nedir, nereye sürülür?",
      "Kaş tarihi nasıl yapılır?",
      "Nedime kimdir, düğünde ne iş yapar?",
      "Sırma iplik ne işe yarar?",
      "Tırnak jeli ile kalıcı oje farkı nedir?",
      "Düzleştirici ile maşa ne fark eder?",
      "Sealer nedir, makyajda hangi aşamada kullanılır?",
      "Bridal nedir, düğünde kim giyer?",
      "Sarık bağlanırken dikkat edilen şey nedir?",
      "Fırça çeşitleri ne işe yarar (dudak fırçası, allık fırçası)?",
      "Mezoterapi saç bakımı nasıl yapılır?",
      "Henna gecesi nedir, ne yapılır?",
      "Cilt toni ile nemlendirici arasındaki fark nedir?",
      "Manikür ile pedikür farkı nedir?",
      "Epilasyon çeşitleri hangileridir?",
    ],
  },
  {
    id: "erkek-dunyasi",
    title: "Erkekler Dünyası",
    art: "top",
    desc: "Partnerin erkekler dünyasından ne kadar anlıyor? Sen göster, o açıkla, sen hakem ol.",
    items: [
      "Ofsayt nedir, ne zaman verilir?",
      "Süper Lig'de bir takımın kadrosuna kaç yabancı oyuncu alınır?",
      "Motor yağı ne zaman değiştirilir?",
      "Sıfırdan yüz nedir, nasıl yapılır?",
      "Manuel vites nasıl kullanılır?",
      "Korniça nedir, futbolda ne zaman kullanılır?",
      "Dizel ile benzinli motorun farkı nedir?",
      "Oyunda 'combo' ne demektir (dövüş oyunlarında)?",
      "Futbolda penaltı atışı nasıl yapılır?",
      "Basketbolda üç sayı çizgisi nedir?",
      "Kafa topu nasıl doğru atılır?",
      "Bilgisayarda GPU ne işe yarar?",
      "Trim ne demektir (arabada)?",
      "Şalt nedir, ne zaman kullanılır?",
      "Uzaktan kumandasız TV nasıl açılır?",
    ],
  },
];
