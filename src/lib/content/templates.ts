// "İkimiz" hazır içerik bankası: Şablonlar
// Date planı şablonları ve sevgi notu şablonları.
// Bu dosya types.ts içindeki tipleri birebir kullanır.

import type { DatePlanTemplate, NoteTemplate } from "./types";

// ---------------------------------------------------------------------------
// DATE PLAN ŞABLONLARI
// ---------------------------------------------------------------------------

export const DATE_PLAN_TEMPLATES: DatePlanTemplate[] = [
  {
    id: "tpl-001",
    title: "Film Gecesi",
    description:
      "Işıkları kısın, battaniyeleri açın: kimsenin rahatsız edemeyeceği, size özel bir sinema seansı kuruyorsunuz.",
    icon: "Film",
    duration: "3-4 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "19:00",
        title: "Filmi kura ile seçin",
        detail:
          "Her biriniz üç film önerisini kâğıda yazıp bir kâseye atın, çekilen isim gecenin galası olur. Kaybeden itiraz edemez, sadece mısır patlatır.",
      },
      {
        time: "19:30",
        title: "Atıştırmalık barını kurun",
        detail:
          "Mısır, cips ve kuruyemişi küçük kaselerle servis tezgahına dizin. Menüyü birlikte hazırlamak bile gecenin yarısı.",
      },
      {
        time: "19:50",
        title: "Işıklar ve yerleşim",
        detail:
          "Salonu tek bir loş lambayla aydınlatıp battaniyeleri açın. Koltuğun 'iyi tarafını' taş-kâğıt-makas ile belirleyin.",
      },
      {
        time: "20:00",
        title: "Gala başlıyor",
        detail:
          "Telefonları uçak moduna alıp filmi başlatın. Duraklatma hakkı her birinize yalnızca bir kez.",
      },
      {
        time: "22:00",
        title: "Jenerik sonrası sohbet",
        detail:
          "İlk on dakikayı 'en sevdiğim sahne' sohbetine ayırın. Eleştiri yapacak taraf, hakkını bir sonraki film seçiminde kullansın.",
      },
    ],
    checklist: [
      "Aday filmler için üçer öneri belirle",
      "Patlamış mısır ve atıştırmalıkları hazırla",
      "Battaniye ve yastıkları salona taşı",
      "Loş ışık için uygun bir lamba bul",
      "İçecekleri masaya diz",
      "Telefonu uçak moduna almaya söz ver",
    ],
    tip: "Filmi beğenmeseniz bile seçimi yapan tarafı alkışlayın; sinema zevki tartışması, sinema gecesinden kısa sürer.",
  },
  {
    id: "tpl-002",
    title: "Ev Restoranı",
    description:
      "Bir akşamlığına evin adını değiştirin: mum ışığında, üç aşamalı menüyle ikinize özel bir restoran.",
    icon: "Wine",
    duration: "2-3 saat",
    budget: "orta",
    steps: [
      {
        time: "17:00",
        title: "Menüyü planlayın",
        detail:
          "Ana yemek, meze ve tatlıdan oluşan üç aşamalı bir menü kararlaştırın. Menüyü el yazısıyla bir kâğıda yazıp masanın ortasına koyun.",
      },
      {
        time: "17:20",
        title: "Mutfakta ekip düzeni",
        detail:
          "Biriniz şef biriniz yardımcı olarak görevleri paylaşın. Baştan anlaşın: mutfakta şefin sözü son sözdür.",
      },
      {
        time: "18:30",
        title: "Salonu restorana çevirin",
        detail:
          "Mumları yakın, masa örtüsünü serin, müziği açın. Bu masada akşam boyunca telefon kullanmak yasak.",
      },
      {
        time: "19:15",
        title: "Servis ve ikram",
        detail:
          "Yemekleri özenle tabaklara alıp masada servis edin. Telefonlar mutfakta kalsın; akşamın yıldızı göz teması.",
      },
      {
        time: "20:15",
        title: "Tatlı ve anı sohbeti",
        detail:
          "Tatlıyı yavaş yavaş yerken 'ilk buluşmamızda ne giyiyorduk?' sorusuyla anıları tazeleyin.",
      },
    ],
    checklist: [
      "Menü malzemelerini bir gün önceden al",
      "Mum ve kibrit hazırla",
      "Şık hissettirecek kıyafetleri ayarla",
      "Sakin bir çalma listesi oluştur",
      "Masa örtüsü ve peçeteleri ütüle",
      "Tatlıyı önceden yapıp buzdolabına koy",
    ],
    tip: "Yemek yanarsa bile 'şefin spesiyali böyle olur' deyip gülmek, tarif kitabındaki her lezzetten daha değerlidir.",
  },
  {
    id: "tpl-003",
    title: "Piknik",
    description:
      "Bir battaniye, dolu bir sepet ve güzel hava: şehrin koşuşturmasına bir öğleden sonralık ara verin.",
    icon: "Trees",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "11:00",
        title: "Sepeti birlikte doldurun",
        detail:
          "Sandviçler, meyveler ve içecekleri birlikte hazırlayıp paket edin. Herkesin gizli atıştırmalık isteğinin sepette olduğundan emin olun.",
      },
      {
        time: "12:00",
        title: "Yer kapma",
        detail:
          "Ağaç gölgesinde, manzaraya bakan sakin bir nokta seçin. Battaniyeyi sererken rüzgârın yönünü hesaba katın.",
      },
      {
        time: "12:30",
        title: "Yavaş yemek",
        detail:
          "Sepeti açıp acele etmeden atıştırın. Sohbet gündemi: hayaller, seyahat planları, çocukluk anıları.",
      },
      {
        time: "13:30",
        title: "Battaniye oyunları",
        detail:
          "Kart oyunları ya da 'Hiç Yapmadım' gibi sohbet oyunlarıyla öğleden sonrayı renklendirin. Kaybeden sepeti toplar.",
      },
      {
        time: "14:30",
        title: "Izdırapsız ayrılık",
        detail:
          "Etrafı toplayıp iz bırakmadan ayrılın. Dönüş yolunda dondurma molası hakkınız doğmuştur.",
      },
    ],
    checklist: [
      "Battaniye ve minderi hazırla",
      "Sepete suyu ve içecekleri koy",
      "Güneş kremi ve şapkanı al",
      "Islak mendil ile çöp torbası ekle",
      "Taşması kolay atıştırmalıklar hazırla",
      "Bir deste oyun kartı ya da mini oyun bul",
    ],
    tip: "Pikniğin tadı menüde değil sohbette; telefonu sepetin en dibine, gözünüzün ulaşamayacağı bir köşeye koyun.",
  },
  {
    id: "tpl-004",
    title: "Müze Turu",
    description:
      "Salon salon el ele yürüyün; her eser karşısında yeni bir sohbet, her sohbette biraz daha tanışın.",
    icon: "Palette",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "10:30",
        title: "Buluşma ve giriş",
        detail:
          "Müze girişinde buluşup biletleri önceden alın. Ağır çantaları girişteki dolaplara bırakın.",
      },
      {
        time: "11:00",
        title: "Salon salon keşif",
        detail:
          "Her biriniz en çok beğendiği üç eseri fotoğraflayın. Tur sonunda fotoğrafları karşılaştırıp günün favorisini birlikte seçin.",
      },
      {
        time: "12:00",
        title: "Hayali müzayede",
        detail:
          "'Satın alabilseydin hangisini alırdın?' sorusunu eser eser dolaştırın. Gerekçeler ikinizi de şaşırtabilir.",
      },
      {
        time: "12:45",
        title: "Kafe molası",
        detail:
          "Müze kafesinde kısa bir mola verip aklınızda en çok kalan eseri tartışın.",
      },
      {
        time: "13:15",
        title: "Kartpostal kapanışı",
        detail:
          "Çıkıştaki dükkândan birer kartpostal alıp oracıkta birbirinize yazın. Eve dönünce buzdolabı kapağına asmak üzere.",
      },
    ],
    checklist: [
      "Müzenin çalışma saatlerini kontrol et",
      "Rahat yürüyüş ayakkabısı giy",
      "Fotoğraf çekiminin serbest olduğu salonları öğren",
      "Hafif bir sırt çantası ve su hazırla",
      "Kafe molası için küçük bir bütçe ayır",
    ],
    tip: "Sanattan anlamak zorunda değilsiniz; bir eserin karşısında 'bu bende ne uyandırıyor?' diye sormak en güzel sanat sohbetidir.",
  },
  {
    id: "tpl-005",
    title: "Kahvaltı Randevusu",
    description:
      "Güne acele etmeden, ikinizle başlayın: sıcak bir sofra ve sonuna kadar oturulan bir sabah.",
    icon: "Coffee",
    duration: "1-2 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "09:30",
        title: "Sofrada buluşma",
        detail:
          "Hafta içinden bir sabah ya da kalabalık olmayan bir saat seçip sofrada buluşun. Amaç aceleye gelmemek.",
      },
      {
        time: "09:45",
        title: "Menü pazarlığı",
        detail:
          "Tatlı mı tuzlu mu, çay mı kahve mi: kararlar birlikte alınsın. İkisi de olursa kimse kırılmaz.",
      },
      {
        time: "10:00",
        title: "Yavaş kahvaltı",
        detail:
          "Acele etmeden yiyin; 'bugün ilk aklına ne geldi?' gibi yumuşak bir soruyla sohbeti ısıtın.",
      },
      {
        time: "10:45",
        title: "Sabah yürüyüşü",
        detail:
          "Kahvaltıdan sonra mahallede kısa bir tur atın. Vitrinlere bakmak da sabahın tadından sayılır.",
      },
      {
        time: "11:15",
        title: "Günün devri",
        detail:
          "Ayrılmadan önce herkes gününün programını anlatır; akşam 'bugün neler oldu' sorusunun cevabı hazır bekler.",
      },
    ],
    checklist: [
      "Kalabalık saatlerden kaçınmak için planı öne al",
      "Rezervasyon gereken bir yerse önceden ara",
      "Erken uyanmayı kolaylaştırmak için alarmı birlikte kur",
      "Yürüyüş için rahat kıyafet seç",
      "Telefonu masaya değil cebe koy",
    ],
    tip: "Günün ilk saatlerini birlikte geçirmek günün tamamına iyi gelir; kahvaltı randevusu haftanın en ucuz terapisidir.",
  },
  {
    id: "tpl-006",
    title: "Oyun Gecesi",
    description:
      "Unvanlar ödül, kahkahalar serbest: salonu bir gece için kendi şampiyona arenanıza çevirin.",
    icon: "Gamepad2",
    duration: "2-3 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "20:00",
        title: "Arenayı kurun",
        detail:
          "Oyun masasını ya da konsolu hazırlayın. Oynanacak oyunları sıraya dizip bir 'şampiyona tablosu' kâğıdı çizin.",
      },
      {
        time: "20:15",
        title: "Isınma turu",
        detail:
          "Hızlı ve kolay bir oyunla açılış yapın. Kaybeden bir sonraki oyunu seçme hakkını kazanır, moral bozma yasak.",
      },
      {
        time: "21:00",
        title: "Atıştırmalık molası",
        detail:
          "Kısa mola verip puan durumunu yüksek sesle ilan edin. Geriden gelen oyuncuya destek konuşması yapmak serbest.",
      },
      {
        time: "21:15",
        title: "Final maçı",
        detail:
          "Gecenin son oyununu 'final' ilan edin ve ödülü baştan belirleyin: kazanan, ertelemesiz bir istek hakkı sahibidir.",
      },
      {
        time: "22:00",
        title: "Kupa töreni",
        detail:
          "Evdeki bir nesneyi geçici kupa ilan edin; kazanan onunla bir oda turu atsın ve fotoğrafı çekilsin.",
      },
    ],
    checklist: [
      "Oynanacak oyunları önceden seç ve sırala",
      "Atıştırmalık ve içecekleri hazırla",
      "Şampiyona tablosu için kâğıt kalem bul",
      "Ödülü birlikte kararlaştır",
      "Kumanda pillerini kontrol et",
    ],
    tip: "Rekabet tatlı olmalı: kazanan da kaybeden de gülüyorsa oyun gecesi asıl görevini yapmıştır.",
  },
  {
    id: "tpl-007",
    title: "Fotoğraf Turu",
    description:
      "Şehri objektifin arkasından keşfedin; her köşe yeni bir kare, her kare yeni bir hikâye.",
    icon: "Camera",
    duration: "2-3 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "16:00",
        title: "Rota ve tema",
        detail:
          "Bir semt seçip beş duraklık bir fotoğraf rotası planlayın. Tema belirlemek işi kolaylaştırır: kapılar, kediler, sokak tabelaları.",
      },
      {
        time: "16:30",
        title: "Tur başlıyor",
        detail:
          "Her durakta birbirinizin fotoğrafını çekin. Zorlayıcı pozlar yasak, doğal haller teşvik edilir.",
      },
      {
        time: "17:30",
        title: "Yönetmen değişimi",
        detail:
          "Rotanın yarısında rolleri değiştirin; bu sefer diğeriniz objektifin arkasına geçsin. İki tarz, iki ayrı arşiv.",
      },
      {
        time: "18:00",
        title: "Altın saat",
        detail:
          "Gün batımına yakın ışığın en yumuşak olduğu dakikalarda şehrin en güzel karesini arayın.",
      },
      {
        time: "18:45",
        title: "Mini sergi",
        detail:
          "Bir kafede oturup günün karelerini birlikte seçin. En iyisi için 'duvara asılacak' mührünü koyun.",
      },
    ],
    checklist: [
      "Telefonların şarjını tamamla",
      "Yedek güç bankası yanına al",
      "Rahat yürüyüş ayakkabısı giy",
      "Havaya göre katmanlı giyin",
      "Rota için dört beş durak not et",
    ],
    tip: "Birbirinizin en güzel karesini yakalamak istiyorsanız 'poz ver' demek yerine beklemek gerekiyor; sabır en iyi filtre.",
  },
  {
    id: "tpl-008",
    title: "Ev Kampı",
    description:
      "Salonu kamp alanına dönüştürün: yastık kale, el feneri ve battaniyeler altında geçen bir macera gecesi.",
    icon: "Palmtree",
    duration: "Bir akşam boyu",
    budget: "ucretsiz",
    steps: [
      {
        time: "19:00",
        title: "Kamp alanını kurun",
        detail:
          "Sandalyelerin üzerine battaniye gerip yastık kalesi inşa edin. Sağlamlık testi, ikisinin de içine girmesiyle yapılır.",
      },
      {
        time: "19:45",
        title: "Kamp yemeği",
        detail:
          "Yerde yenebilecek bir menü hazırlayın: tost, meyve, termosta sıcak çikolata. Tabak yerine kâğıt peçete serbesttir.",
      },
      {
        time: "20:30",
        title: "Fener sohbeti",
        detail:
          "Işıkları kapatıp el fenerini yüzünüze tutarak korku hikâyeleri ya da çocukluk anıları anlatın. Abartı serbest.",
      },
      {
        time: "21:30",
        title: "Kamp oyunları",
        detail:
          "Gölge oyunları, hayvan sesleri taklidi ya da fener ışığında bulmacalarla karanlığı eğlenceye çevirin.",
      },
      {
        time: "22:30",
        title: "Uyku tulumu görevi",
        detail:
          "Yastık kalesinin içinde sohbeti sürdürün; ilk uyuyakalan ertesi gün kahvaltıyı hazırlar.",
      },
    ],
    checklist: [
      "Yastık ve battaniyeleri salona taşı",
      "El feneri ya da pilli lamba bul",
      "Termosa sıcak içecek doldur",
      "Yerde servis için bir tepsi ayır",
      "Anlatılacak birkaç hikâye düşün",
      "Pillerin dolu olduğunu kontrol et",
    ],
    tip: "Yetişkin olmak bir tercih, yastık kalesi kurmak bir haktır: bu gece için içimizdeki çocuklara vize verin.",
  },
  {
    id: "tpl-009",
    title: "Şarkı Nöbeti",
    description:
      "Salonu bir sahneye çevirin: karaoke, düetler ve gecenin sonunda ikinize ait bir çalma listesi.",
    icon: "Music",
    duration: "2-3 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "20:00",
        title: "Sahneyi kurun",
        detail:
          "Telefonu hoparlöre bağlayıp şarkı sözlerini ekrana açın. Mikrofon olarak mutfak spatulası tamamen meşrudur.",
      },
      {
        time: "20:15",
        title: "Isınma turu",
        detail:
          "Her biriniz sevdiği bir şarkıyı sesi titreyene kadar söylesin. Puanlama yok, alkış zorunlu.",
      },
      {
        time: "21:00",
        title: "Düet saati",
        detail:
          "İkinizin de tam olarak bilmediği şarkılara düet yapın. Yarım yamalak sözler bonus puan getirir.",
      },
      {
        time: "21:45",
        title: "Çalma listesi doğuyor",
        detail:
          "Gecenin ortak listesini oluşturun; her şarkının yanına neden seçildiğini tek cümleyle not edin.",
      },
      {
        time: "22:15",
        title: "Yavaş şarkı kapanışı",
        detail:
          "Gecenin son şarkısını yavaş bir parçadan seçin ve salon ortasında dans ederek bitirin.",
      },
    ],
    checklist: [
      "Hoparlörün şarjını tamamla",
      "Şarkı sözlerini açacak ekranı hazırla",
      "Su ve boğazı yumuşatan atıştırmalıklar koy",
      "Komşular için bitiş saati belirle",
      "Her biriniz üçer şarkılık repertuvar seçsin",
    ],
    tip: "Şarkı söylemek cesaret ister; partnerinizin en bozuk notasında bile en yüksek sesle alkışçı olmak geceyi unutulmaz kılar.",
  },
  {
    id: "tpl-010",
    title: "Yemek Atölyesi",
    description:
      "Mutfakta bir ekip olun: birlikte hamur açın, birlikte dağılın, birlikte afiyetle bitirin.",
    icon: "Pizza",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "18:00",
        title: "Tarif seçimi",
        detail:
          "Birlikte yapacağınız tarifi belirleyin: pizza, mantı ya da hiç denemediğiniz bir dünya mutfağı denemesi. Zorluk seviyesini cesaretinize göre seçin.",
      },
      {
        time: "18:15",
        title: "Tezgah hazırlığı",
        detail:
          "Malzemeleri ölçüp doğramak için görev paylaşın. Kim ne yaptı diye hatırlamayacaksınız, üstelik fark etmez.",
      },
      {
        time: "19:00",
        title: "Ustalık zamanı",
        detail:
          "Tarifi adım adım birlikte uygulayın. Hata payı yüksekse moral payı da yüksek tutulacak.",
      },
      {
        time: "19:45",
        title: "Sunum ve fotoğraf",
        detail:
          "Yemeği tabaklara özenle dizin ve görüntü ne olursa olsun fotoğrafını çekin; yıllar sonra altın değerinde.",
      },
      {
        time: "20:00",
        title: "Tadım ve yıldız",
        detail:
          "Lokma lokma tadıp tarife birer yıldız verin. 'Yeniden yapılır mı?' oylamasıyla atölyeyi kapatın.",
      },
    ],
    checklist: [
      "Tarifi önceden baştan sona oku",
      "Malzeme listesini eksiksiz tamamla",
      "Önlükleri çıkarıp hazır et",
      "Tezgahı temizleyip kapları sıraya diz",
      "Fotoğraf için telefonu mutfakta şarjda tut",
    ],
    tip: "Mutfaktaki küçük kazalar büyük kahkahaların kapısıdır; una bulanmış saçlar yıllar sonra en tatlı fotoğrafınız olur.",
  },
  {
    id: "tpl-011",
    title: "Kitap Kafe Sürprizi",
    description:
      "Birbirinize gizlice kitap seçin, kafede yan yana sessizce okuyun ve sayfa aralarında fısıldaşın.",
    icon: "BookOpen",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "15:00",
        title: "Gizli seçim",
        detail:
          "Kitapçıda yirmişer dakika ayrı dolaşıp partnerinize bir kitap seçin. Seçim gerekçesini kitabın ilk sayfasına not edin.",
      },
      {
        time: "15:45",
        title: "Kitap devri",
        detail:
          "Kitapları takas edin ama hemen açmayın; kafeye yerleşince okuma başlayacak.",
      },
      {
        time: "16:00",
        title: "Sessiz okuma",
        detail:
          "Kafede sakin bir köşe bulun, içeceklerinizi alın ve kırk dakika boyunca sessizce okuyun.",
      },
      {
        time: "16:45",
        title: "İlk izlenim",
        detail:
          "Okuduğunuz bölümle ilgili birer cümle paylaşın. Spoiler vermek yasak, meraklandırmak serbest.",
      },
      {
        time: "17:15",
        title: "İkinci tur",
        detail:
          "Tekrar okumaya dönün; kitabını önce bitiren, diğerine bir içecek ısmarlar.",
      },
    ],
    checklist: [
      "Kitap bütçesini baştan belirle",
      "Seçim gerekçesi için not kâğıdı bul",
      "Sakin bir kafe ara, kalabalık saatlerden kaçın",
      "Okuma gözlüğünü eve bırakma",
      "Kitap ayracı olacak küçük bir hediye düşün",
    ],
    tip: "Sessizce yan yana olmak da birlikteliktir; bazen en derin bağ, hiç konuşmadan kurulur.",
  },
  {
    id: "tpl-012",
    title: "Alışveriş Radarı",
    description:
      "Bit pazarında ve antika dükkânlarında hazine avına çıkın; her raf bir sürpriz, her eser bir hikâye.",
    icon: "ShoppingBag",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "10:30",
        title: "Radarı ayarlayın",
        detail:
          "Bit pazarı ya da antika sokağı seçip bütçe üst sınırını baştan belirleyin. Fotoğraf çekme hakkı sınırsızdır.",
      },
      {
        time: "11:00",
        title: "Hazine avı",
        detail:
          "İsterseniz ayrı dolaşıp partneriniz için 'en çok ona göre' bir nesne bulun. Pazarlığı birlikte icra edin.",
      },
      {
        time: "12:00",
        title: "Buluşma ve gösteri",
        detail:
          "Bulduklarınızı birbirinize gösterin; günün en 'siz' nesnesi oylaması yapılsın.",
      },
      {
        time: "12:30",
        title: "Hikâye turu",
        detail:
          "Aldığınız ya da görüp almadığınız bir nesne için uydurma bir hikâye anlatın. En yaratıcı anlatan bir sonraki turu yönetir.",
      },
      {
        time: "13:00",
        title: "Kapanış kahvesi",
        detail:
          "Günün keşiflerini bir kahve eşliğinde özetleyin ve 'bir sonraki sefere' listesine notlar ekleyin.",
      },
    ],
    checklist: [
      "Pazarlık için nakit bulundur",
      "Taşıma için dayanıklı bir çanta al",
      "Erken saatlerde git, iyi mallar ilk satılır",
      "Bütçe üst sınırını birlikte belirle",
      "Uzun yürüyüşe uygun ayakkabı giy",
    ],
    tip: "Bir nesnenin değeri etiketinde değil size anlattığı hikâyededir; üç kuruşluk biblo bile yıllarca sohbet konusu olur.",
  },
  {
    id: "tpl-013",
    title: "Spa Ev Günü",
    description:
      "Evi bir gün için bakım merkezine çevirin: sıcak havlular, yüz maskeleri ve ekranlardan uzak bir dinlenme.",
    icon: "Sparkles",
    duration: "3 saat",
    budget: "orta",
    steps: [
      {
        time: "15:00",
        title: "Spa atmosferi",
        detail:
          "Havluları ısıtın, mumları yakın, sakin bir müzik açın. Işıkları kısmak atmosferin yarısıdır.",
      },
      {
        time: "15:30",
        title: "Sıra sende masajı",
        detail:
          "Sırayla omuz ve sırt masajı yapın; her birine on dakika. Şikâyetler ve iltifatlar seanstan sonra toplanır.",
      },
      {
        time: "16:15",
        title: "Yüz maskesi ritüeli",
        detail:
          "Yüz maskelerini birbirinize uygulayın. Maskeler kururken saçma ama komik fotoğraflar çekilebilir.",
      },
      {
        time: "17:00",
        title: "Çay ve meyve molası",
        detail:
          "Bitki çayı ve meyve tabağıyla ara verin. Sohbet sorusu: en son ne zaman bu kadar gevşemiştiniz?",
      },
      {
        time: "17:30",
        title: "Kapanış bakımı",
        detail:
          "Nemlendiricileri sürüp sessizce kapanış yapın. Akşam için plan yok; gevşemiş halde evde devam.",
      },
    ],
    checklist: [
      "Yüz maskesi ve nemlendirici temin et",
      "Havlu ve bornozları yıkatıp katla",
      "Mum ve sakin bir müzik listesi hazırla",
      "Masaj yağı ya da losyon al",
      "Bitki çayı ve meyve tabağı ayarla",
    ],
    tip: "Birlikte dinlenmek birlikte eğlenmek kadar değerlidir; bakım günü cildinize olduğu kadar sabrınıza da iyi gelir.",
  },
  {
    id: "tpl-014",
    title: "Yıldız İzleme",
    description:
      "Şehir ışıklarından uzaklaşın, battaniyeye sarılın ve gökyüzü altında evren boyutunda sohbet edin.",
    icon: "Star",
    duration: "2 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "20:30",
        title: "Gözlem noktası",
        detail:
          "Işık kirliliğinden uzak ama güvenli ve bilinen bir nokta seçin; tepeler, sahil kenarları ya da şehir dışındaki piknik alanları iyi adaylardır.",
      },
      {
        time: "21:00",
        title: "Gözlem kampı",
        detail:
          "Battaniyeleri serin, yastıkları enseye koyun. Termosta sıcak içecek zorunlu ekipmandır.",
      },
      {
        time: "21:15",
        title: "Takımyıldız avı",
        detail:
          "Telefonunuzdaki yıldız haritası uygulamasıyla takımyıldızları arayın. İlk bulan bir dilek hakkı kazanır.",
      },
      {
        time: "21:45",
        title: "Evren sohbeti",
        detail:
          "'Başka bir gezegende yaşasaydık...' gibi büyük sorularla sohbeti derinleştirin. Cevaplar değil merak önemlidir.",
      },
      {
        time: "22:15",
        title: "Dilek ve dönüş",
        detail:
          "Göktaşı kollayın; her görene birer dilek tutun. Dönüş yolunda gecenin en güzel anını seçin.",
      },
    ],
    checklist: [
      "Kalın battaniye ve yastıkları arabaya koy",
      "Termosa sıcak çikolata ya da çay doldur",
      "Yıldız haritası uygulamasını önceden indir",
      "El fenerinin kırmızı ışık modunu ayarla",
      "Yazsa böcek kovucu, kışsa katmanlı kıyafet al",
      "Gitmeden hava durumunu kontrol et",
    ],
    tip: "Yıldızlar bulutların arkasına saklanırsa bile el ele tutuşmak harika bir plan B'dir.",
  },
  {
    id: "tpl-015",
    title: "Gün Batımı Buluşması",
    description:
      "Günün son ışıklarını birlikte karşılayın: bir tepe, bir sahil ya da şehrin en güzel penceresi.",
    icon: "Sun",
    duration: "1-2 saat",
    budget: "ucretsiz",
    steps: [
      {
        time: "18:00",
        title: "Batış saatini öğrenin",
        detail:
          "Gün batımı saatini kontrol edip yarım saat önce noktada olun. Fotoğraf için en yumuşak ışık tam bu vakittir.",
      },
      {
        time: "18:15",
        title: "Yerleşme",
        detail:
          "Manzaralı noktaya battaniyeyi serin ve atıştırmalıkları açın. Rüzgârdan korunaklı bir yer bulmak şanstır.",
      },
      {
        time: "18:30",
        title: "Batış seansı",
        detail:
          "Gökyüzünün renk değişimini sessizce izleyin; bitince herkes gününün en güzel anını anlatır.",
      },
      {
        time: "19:00",
        title: "Mavi saat yürüyüşü",
        detail:
          "Gün battıktan sonraki mavi saatte kısa bir yürüyüş yapın; şehir bambaşka bir yüz takınır.",
      },
      {
        time: "19:30",
        title: "Kapanış içeceği",
        detail:
          "Günü bir içecekle taçlandırın: ya eve dönün ya da sevdiğiniz kafeye uğrayın.",
      },
    ],
    checklist: [
      "Gün batımı saatini ve hava durumunu kontrol et",
      "Battaniye ve hafif atıştırmalık al",
      "Fotoğraf için telefonu şarj et",
      "Rüzgâra göre katmanlı giyin",
      "Noktaya ulaşım ve dönüş planını yap",
    ],
    tip: "Gün batımı her akşam yeniden doğar; onu izlediğiniz kişi her seferinde biriciktir.",
  },
  {
    id: "tpl-016",
    title: "Sokak Lezzetleri Turu",
    description:
      "Aynı masada değil aynı sokakta doyun: her durakta bir lokma, her lokmada yeni bir favori.",
    icon: "UtensilsCrossed",
    duration: "2-3 saat",
    budget: "ekonomik",
    steps: [
      {
        time: "18:30",
        title: "Rota planı",
        detail:
          "Bir semtte üç dört duraklık bir lezzet rotası kurun: bir yerden tuzlu, bir yerden tatlı, bir yerden içecek.",
      },
      {
        time: "19:00",
        title: "İlk durak",
        detail:
          "İlk porsiyonu paylaşarak açılışı yapın; tek tabak, iki çatal, iki ayrı yorum.",
      },
      {
        time: "19:45",
        title: "Yürüyerek sindirme",
        detail:
          "Durakların arasını yürüyerek kapatın. Sokakta yemek yemek lezzetin ve sohbetin yarısıdır.",
      },
      {
        time: "20:15",
        title: "Tatlı finali",
        detail:
          "Rotayı tatlıyla kapatın. Her durak için on üzerinden puan verin; puan tartışmaları serbesttir.",
      },
      {
        time: "20:45",
        title: "Favoriler listesi",
        detail:
          "Dönüş yolunda 'bir daha buraya' ve 'buraya da bir kere' listelerini güncelleyin.",
      },
    ],
    checklist: [
      "Üç dört duraklık rota ve sıra planla",
      "Nakit ve kartı yanına al",
      "Rahat yürüyüş ayakkabısı giy",
      "Paylaşmak için peçete bulundur",
      "Kalabalık saatlere göre esnek planla",
    ],
    tip: "Sokak yemekleri mütevazıdır ama birbirinize 'senin ağzından bir ısırık' uzatmak en şık servis biçimidir.",
  },
];

// ---------------------------------------------------------------------------
// SEVGİ NOTU ŞABLONLARI
// {es} yer tutucusu, uygulamada partnerin adıyla değiştirilir.
// ---------------------------------------------------------------------------

export const NOTE_TEMPLATES: NoteTemplate[] = [
  // ---- Sevgi ----
  {
    id: "note-001",
    title: "Her Akşam Aynı Düşünce",
    category: "sevgi",
    body: "Gün ne kadar yorucu geçerse geçsin, sonunda aklıma sen geliyorsun {es}. Seninle konuşmadan uyumak, kitabı son sayfasından önce bırakmaya benziyor; her şey yarım kalıyor. Yarım kalan şeyler tamamlanmak için sabırsızlanır, ben de tam olarak öyleyim.",
  },
  {
    id: "note-002",
    title: "Sıradanlık İlacı",
    category: "sevgi",
    body: "Bugün en sıradan işlerimi yaparken aniden seni düşündüm ve işte o an her şey kolaylaştı {es}. Sen benim sıradan bir günün içine serpilmiş şekerimsin. Bu notu okurken gülümsediysen kârımız tamam.",
  },
  {
    id: "note-003",
    title: "Kısa Bir Hatırlatma",
    category: "sevgi",
    body: "Sana bir şey hatırlatmak istiyorum {es}: dünyanın en kalabalık gününde bile gözlerim seni arıyor. Bu alışkanlığım eskimiyor, tam tersine her gün biraz daha sağlamlaşıyor. Sen benim en sevdiğim, asla bırakamayacağım alışkanlığımsın.",
  },
  {
    id: "note-004",
    title: "Eski Mektup Usulü",
    category: "sevgi",
    body: "Eski mektuplarda 'gözlerinden öperim' diye bir kapanış varmış {es}; bu satırları tam olarak öyle kapatıyorum. Gözlerinden öperim, gülüşünden ısıtırım kendimi. Kalan her yerinden saygıyla, sonsuza dek senin.",
  },

  // ---- Sabah ----
  {
    id: "note-005",
    title: "Sabah Enerjisi",
    category: "sabah",
    body: "Günaydın {es}. Kahvenin kokusu, güneşin ilk ışığı ve benim uyanma sebebim: sıralamaya dikkat ederseniz ben kahveden de önce geliyorum. Bugün de gözlerimi açar açmaz seni düşündüm. Kendine iyi bak, akşam hesaplaşacağız: bugün kim kimi daha çok özledi diye.",
  },
  {
    id: "note-006",
    title: "Uzaktan Günaydın",
    category: "sabah",
    body: "Günaydın {es}. Bugün ayrı yataklardan uyanıyoruz ama biliyorum, sen de tıpkı benim gibi alarmı kapatıp beş dakika daha yastığına sarıldın. O beş dakikanın telafisini akşam üstüne almayı unutma. Günün ilk bardak suyunu içtin mi?",
  },
  {
    id: "note-007",
    title: "Günün İlk Sözü",
    category: "sabah",
    body: "Bugün konuşacağım ilk insan sen olacaksın {es}, o yüzden günaydın demek için buradayım. Umarım gün sana karşı nazik olur, işlerin yolunda gider ve gülüşün hiç eksik olmaz. Unutma: bugün de seni çok seven, seni düşünen biri var.",
  },
  {
    id: "note-008",
    title: "Kahvaltı Yarışı Duyurusu",
    category: "sabah",
    body: "Günaydın {es}. Resmî bir duyuru: kim önce uyanırsa kahvaltıyı hazırlama onurunu kazanacaktır. Bu notu sana yazarak aslında yarışı kaybettiğimi de ilan ediyorum. Neyse ki sana yenilmek, yenmekten daha sevindirici bir iştir.",
  },

  // ---- Gece ----
  {
    id: "note-009",
    title: "Yarım Kaldığımız Yerden",
    category: "gece",
    body: "İyi geceler {es}. Sohbetimiz yine bir yerde yarıda kaldı ama dert değil; yarım kalan şeyler devam etmek için güzel birer bahane. Yarın kaldığımız yerden, hatta birkaç adım öteden devam edelim. Rüyalarının bir köşesinde benim de olduğumu unutma.",
  },
  {
    id: "note-010",
    title: "Uyku Töreni",
    category: "gece",
    body: "Evet {es}, gün bitti ve hak edilen dinlenme vakti geldi. Bugün yorulan her hücrenin için baştan sona bir 'iyi geceler' borcum var. Gözlerini kapatmadan önce bir kez gülümsediğinden emin ol; ben senin gülüşünün uykuya dalmadan önceki son karesi olmak istiyorum.",
  },
  {
    id: "note-011",
    title: "Gece Bekçisi",
    category: "gece",
    body: "Bütün şehir sustu {es}, ben hâlâ sana iyi geceler demeyi bekliyorum. Uykun geldiyse notu yarına saklayabilirsin, gücenmem. Ama şunu bil: bugün de günün en güzel kısmı seninle geçen saatlerdi. Tatlı rüyalar.",
  },
  {
    id: "note-012",
    title: "Karanlıkta Bir Fener",
    category: "gece",
    body: "İyi geceler {es}. Bu gece aklına endişeli düşünceler gelirse onlara benim adımı söyleyiver, dağılırlar. Karanlıkta yalnız değilsin; bu not, senin için her gece yanan küçük bir fener. Şimdi güzelce uyu, sabah yine aynı yerdeyim.",
  },

  // ---- Özür ----
  {
    id: "note-013",
    title: "Özür Borcum Var",
    category: "ozur",
    body: "{es}, bugün sana hak ettiğim gibi davranmadım ve bunu düşündükçe içim cız ediyor. Haklıydın, ben de biliyordum ama gururum konuşma hakkımı elinden aldı. Özür diliyorum; en büyük derdim, kırdığım yerin izi. Bu borcu ödemek için elimden gelen her şeyi yapacağım.",
  },
  {
    id: "note-014",
    title: "Kavganın Son Cümlesi",
    category: "ozur",
    body: "Bugün tartıştık {es} ama sana söyleyemediğim son cümle şuydu: ben seninle değil, seninle ilgili sorunla kavga ediyorum. Çünkü sen benim karşı tarafım değil, her koşulda birlikte durduğum tarafsın. Özür dilerim; bir daha ki sefere bu cümleyi ilk cümle yapmaya söz veriyorum.",
  },
  {
    id: "note-015",
    title: "Gururuma Rağmen",
    category: "ozur",
    body: "Sana küsüp kalmak istemiyorum {es}; küssem bile bir saat dayanamayacağımı ikimiz de biliyoruz. İşte yine öyle oldu: içindeki özür, gururumun duvarını aştı ve bu notun sonuna kadar koştu. Affetmeni beklemiyorum, sadece bir fırsat vermeni istiyorum.",
  },
  {
    id: "note-016",
    title: "Geri Almak İstediğim Cümle",
    category: "ozur",
    body: "Bugün söylediğim o cümle aklımdan çıkmıyor {es}; keşke sözcükler kalemle yazılmış gibi silinebilseydi. Sözcükler ağzımdan kolay çıkıyor ama izleri uzun kalıyor, bunu en acı şekilde öğrendim. Bıraktığım izi sabırla ve sevgiyle onarmak istiyorum. Bana bir şans daha verir misin?",
  },

  // ---- Teşekkür ----
  {
    id: "note-017",
    title: "Küçük Ama Büyük",
    category: "tesekkur",
    body: "Bugün benim için yaptığın şeye 'önemli bir şey değil' dedin {es}, ama o küçük şey bütün günümü kurtardı. Senin iyilik yapma biçimin gösterişsiz; sanırım tam da bu yüzden bu kadar büyüleyici. Teşekkür ederim, iyi ki beni bu kadar iyi tanıyorsun.",
  },
  {
    id: "note-018",
    title: "Sabrına",
    category: "tesekkur",
    body: "Bu satırları yalnızca sana teşekkür etmek için yazıyorum {es}. En sevimsiz hâlimde bile elimi bırakmadığın ve yorgunluklarımı hesaba kattığın için sana minnettarım. Sabrın benim en büyük şansım; iyi ki varsın.",
  },
  {
    id: "note-019",
    title: "Fark Ettim",
    category: "tesekkur",
    body: "Bugün bana yardım ettiğinde {es}, bunu sıradan bir görevmiş gibi yaptın. Ama ben her şeyi fark ettim: yanımda duruşunu, işleri çözüşünü ve sonra hiçbir şey olmamış gibi davranışını. Hepsini gördüm ve hepsi için müteşekkirim.",
  },
  {
    id: "note-020",
    title: "Sebepsiz Teşekkür",
    category: "tesekkur",
    body: "Bu notun özel bir sebebi yok {es}; sadece bugün var olduğun için teşekkür etmek istedim. Hayatıma kattıkların listesi bu notaya sığmaz ama kısaca söyleyeyim: huzur, kahkaha ve biraz da macera. Teşekkürler, varlığın yeter.",
  },

  // ---- Özel Gün ----
  {
    id: "note-021",
    title: "Yıldönümümüz",
    category: "ozel-gun",
    body: "Bugün tam olarak o ilk gün gibi {es}: yine kalbim hızlı atıyor, yine ellerim heyecandan titriyor. Tek fark, o gün merak ettiğim her şeyin bugün gerçek olması. Nice yıllara, aynı heyecanla.",
  },
  {
    id: "note-022",
    title: "Sevgililer Günü",
    category: "ozel-gun",
    body: "Sevgililer Günü diye bir gün icat etmeye gerek yoktu {es}, çünkü seninle her gün zaten o gün gibi geçiyor. Ama olsun, bugün vesile: kocaman bir 'seviyorum' demek için bir bahane daha. Seni dünden çok, yarından az seviyorum.",
  },
  {
    id: "note-023",
    title: "Doğum Günün",
    category: "ozel-gun",
    body: "Bugün dünyaya senin gibi bir armağan geldi {es}, şanslı olan hepimiziz. Doğduğun, büyüdüğün ve sonunda benim yoluma çıktığın için müteşekkirim. İyi ki doğdun, iyi ki varsın; nice sağlıklı, mutlu ve birlikte yıllara.",
  },
  {
    id: "note-024",
    title: "Küçük Yıldönümü",
    category: "ozel-gun",
    body: "Takvim yaprakları hızla dönüyor {es}, ama ben bizim ilk günü her detayıyla saklıyorum. İlk gülüşün, ilk el sıkışmamız, ilk 'kal' deyişin: hepsi ayrı birer kutlama sebebi. Seninle geçen her gün, hakkı olan yıldönümünü yaşıyor.",
  },
];
