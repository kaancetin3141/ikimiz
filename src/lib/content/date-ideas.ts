// "İkimiz" uygulaması date önerileri ve aşk sözleri içerik bankası.
// 64 date önerisi (her kategoriden 8'er adet) ve 40 aşk sözü içerir.
// Bütçe, süre ve yer dağılımları dengeli tutulmuştur.

import type { DateIdea, LoveQuote } from "./types";

export const DATE_IDEAS: DateIdea[] = [
  // ---------- Romantik ----------
  {
    id: "di-001",
    title: "Boğaz'da Gün Batımı Pikniği",
    description:
      "Boğaz'a karşı simit ve çay eşliğinde gün batımını izleyin; masum bir rekabet için taş sektirmeyi de ekleyin. Saatin nasıl geçtiğini anlamayacaksınız.",
    category: "romantik",
    budget: "ucretsiz",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-002",
    title: "Balkonda Simitli Kahvaltı",
    description:
      "Güne demli çay, taze simit ve aceleye gelmeyen bir sohbetle başlayın. Balkonda iki sandalye ve bolca güneş; şıklıktan çok huzur gerekiyor.",
    category: "romantik",
    budget: "ekonomik",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-003",
    title: "Çay Bahçesinde Uzun Bir Öğleden Sonra",
    description:
      "Sırtınızı ağaca verip tavlayı kurun, ara ara denize doğru bakın. Çay bahçelerinin o güzelim yavaşlığı ikinize de çok yakışıyor.",
    category: "romantik",
    budget: "ekonomik",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-004",
    title: "Mum Işığında İki Kişilik Yemek",
    description:
      "Telefonlar kapalı, mumlar yanık, müzik kısık. Menü ne olursa olsun bu akşamın asıl şefi, ikinizin mahremiyeti.",
    category: "romantik",
    budget: "orta",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-005",
    title: "Sahilde Gün Batımı Yürüyüşü",
    description:
      "Ayakkabılarınızı çıkarıp ıslak kumda yürüyün, dalgaların sesini sohbetinize eşlik ettirin. Dönüş yolunu bilerek uzatın.",
    category: "romantik",
    budget: "ucretsiz",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-006",
    title: "Yatakta Eski Film Maratonu",
    description:
      "Battaniyeyi çekin, mısırları patlatın, ilk buluşmanızda izlediğiniz filmi yeniden açın. Ara verip eski fotoğraflara gülmek serbest.",
    category: "romantik",
    budget: "ucretsiz",
    duration: "uzun",
    place: "evde",
  },
  {
    id: "di-007",
    title: "Evde Spa Gecesi",
    description:
      "Mumları yakın, sakin bir çalma listesi seçin ve sırayla omuz masajı yapın. Yüz maskeleri eşliğinde dedikodu bölümü gecenin zorunlu dersidir.",
    category: "romantik",
    budget: "ekonomik",
    duration: "uzun",
    place: "evde",
  },
  {
    id: "di-008",
    title: "Şömine Başı Kaçamığı",
    description:
      "Kışın ortasında şömineli bir butik otel ya da dağ evi bulun. Ateşin çıtırtısı, sıcak bir içecek ve hiçbir yere yetişmek zorunda olmama hissi: tarif bu.",
    category: "romantik",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },

  // ---------- Eğlence ----------
  {
    id: "di-009",
    title: "Tavla ve Okey Turnuvası",
    description:
      "Eski usül: ıstakalar, zar sesleri ve bolca laf. Kaybeden ertesi hafta kahvaltı hazırlasın; anlaşmayı baştan yapın.",
    category: "eglence",
    budget: "ucretsiz",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-010",
    title: "Tema Parkta Adrenalin Günü",
    description:
      "Hızlı trenlerde birlikte bağırın, dönme dolapta şehri tepeden görün. Burada yaş kontrolü yok; cesaret ölçüsü kahkahanız.",
    category: "eglence",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-011",
    title: "Bowling Maçı",
    description:
      "Ayakkabıları bağlayın, isimlerinizi ekrana yazdırın, strike pozlarınızı prova edin. Skorun değil, attığınız kahkahaların sayısı tutulacak.",
    category: "eglence",
    budget: "orta",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-012",
    title: "Kaçış Odası Macerası",
    description:
      "Bir saatte çıkmanız gereken oda, kilitler ve ipuçlarıyla dolu. Birbirinizin zor anlarda nasıl düşündüğünü görüp gurur duyacaksınız.",
    category: "eglence",
    budget: "orta",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-013",
    title: "Konsol Oyun Gecesi",
    description:
      "Turnuvayı kurun, koltuğu kapın ve kaybeden bulaşık yıkasın deyin. Rekabet bile birlikteyken daha tatlı.",
    category: "eglence",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-014",
    title: "Salon Karaoke Partisi",
    description:
      "Bir karaoke listesi, iki mikrofon yerine iki duş teknesi ve sınırsız cesaret. Sesin güzel olması şart değil; söylerken yüzünüzün gülmesi yeter.",
    category: "eglence",
    budget: "ucretsiz",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-015",
    title: "Evde Dart Turnuvası",
    description:
      "Dart tahtasını duvara asın, çizgiyi bantla belirleyin ve atışlarınızı turnuva ciddiyetiyle yapın. Iskalamak da oyundandır, inanın.",
    category: "eglence",
    budget: "ekonomik",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-016",
    title: "Tombala Gecesi",
    description:
      "Kartonları dağıtın, çekirdeklerle işaretleyin, 'çekiliyor' naralarını kesmeyin. Ödül bir öpücük; kimse zarar etmez, herkes kazanır.",
    category: "eglence",
    budget: "ekonomik",
    duration: "kisa",
    place: "evde",
  },

  // ---------- Macera ----------
  {
    id: "di-017",
    title: "Kanyonda Rafting",
    description:
      "Fırtına Deresi ya da Köprüçay'da küreklere asılın, yüzünüze çarpan soğuk suya kahkahayla karşılık verin. Ortak zafer fotoğrafı çekilmek zorunlu.",
    category: "macera",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-018",
    title: "Sahilde Bisiklet Turu",
    description:
      "Deniz kenarındaki bisiklet yoluna atlayın, rüzgârı saçlarınıza davet edin. Yorulunca çay molası, keyiflenince mini yarış; ritmi siz ayarlayın.",
    category: "macera",
    budget: "ekonomik",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-019",
    title: "Doğada Kamp",
    description:
      "Çadırı birlikte kurun, ateş yakma sanatında yarışın, yıldızların altına yatın. Sabah termos çayı, kampın en tatlı ödülüdür.",
    category: "macera",
    budget: "ekonomik",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-020",
    title: "Yamaç Paraşütü Deneyimi",
    description:
      "Babadağ'dan havalanıp Ölüdeniz'in turkuazı üzerinde süzülün. Korkularla vedalaşın; inişte ayaklar yere değmeden sevinç narası sizden.",
    category: "macera",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-021",
    title: "Duvar Tırmanışı",
    description:
      "Emniyet kemerlerini takın; biri duvarı tırmanırken diğeri ipin ucunda. Bir metre yükselmeniz bile alkışı fazlasıyla hak ediyor.",
    category: "macera",
    budget: "ekonomik",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-022",
    title: "Kapadokya Usulü ATV Safari",
    description:
      "Tozu dumana katıp peri bacalarının arasından geçin. Şehirdeyseniz bile size en yakın ATV parkuru aynı heyecanı vaat ediyor.",
    category: "macera",
    budget: "orta",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-023",
    title: "Evde Define Avı",
    description:
      "Biri evin köşelerine ipuçları saklar, diğeri bulmacaları çözerek hazineye ulaşır. Hazine bir çikolata da olabilir, bir öpücük de.",
    category: "macera",
    budget: "ucretsiz",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-024",
    title: "Kendi Kaçış Odanızı Kurun",
    description:
      "Bir hikâye yazın, bulmacalar hazırlayın ve partnerinize 45 dakika verin. Sonra roller değişir; senaryo bu kez sizden çıkar.",
    category: "macera",
    budget: "ucretsiz",
    duration: "uzun",
    place: "evde",
  },

  // ---------- Sanat ----------
  {
    id: "di-025",
    title: "Seramik Atölyesinde Çömlek Günü",
    description:
      "Çarkın başına geçin, çamurla uğraşın ve birbirinizin vazolarına gülün. Çarpık da olsalar iki parçayı da saklayın; yıllar sonra en kıymetli eşyanız olurlar.",
    category: "sanat",
    budget: "ozel",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-026",
    title: "Ebru Sanatı Deneyimi",
    description:
      "Suya damlayan boyaları tarayarak size ait bir desen yaratın. Ebruda hata diye bir şey yoktur; her damla tablonun en güzel parçasıdır.",
    category: "sanat",
    budget: "orta",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-027",
    title: "Evde Resim Gecesi",
    description:
      "İki tuval, bir kutu boya ve birbirinizin portresini çizme cesareti. Sonuçlar müzeye girmez belki ama buzdolabı kapağına asılmayı hak eder.",
    category: "sanat",
    budget: "ekonomik",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-028",
    title: "Şehirde Fotoğraf Safarisi",
    description:
      "Telefonlar hazır, konu serbest: renkler, kapılar, sokaklar, siz. Akşam fotoğrafları gözden geçirirken kahkahalar garantili.",
    category: "sanat",
    budget: "ucretsiz",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-029",
    title: "Modern Sanat Sergisinde Tartışma",
    description:
      "Bazı işlere 'bu da mı sanat' diye kaşınızı kaldıracaksınız, bazılarının önünde dakikalarca duracaksınız. Sergi sonrası kafede eleştiri toplantısı yapın; uzmanlık şart değil.",
    category: "sanat",
    budget: "ekonomik",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-030",
    title: "Evde Şiir Gecesi",
    description:
      "Yunus'u, Nâzım'ı, Can Yücel'i karşılıklı sesli okuyun. Sonra birbirinize ikişer dörtlük yazın; ölçü değil samimiyet önemli.",
    category: "sanat",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-031",
    title: "Fincan Boyama",
    description:
      "Beyaz fincanlara seramik boyayla desenler işleyin, altlarına isimlerinizi yazın. Sabah kahveleri artık her gün hediye gibi gelecek.",
    category: "sanat",
    budget: "ekonomik",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-032",
    title: "Evde Salsa Dersi",
    description:
      "Bir başlangıç dersi videosu açın, salonu dans pistine çevirin. Ayak basmak kaçınılmaz; özür dilemek yerine gülerek devam edin.",
    category: "sanat",
    budget: "ucretsiz",
    duration: "orta",
    place: "evde",
  },

  // ---------- Yemek ----------
  {
    id: "di-033",
    title: "Mantı Açma Günü",
    description:
      "Hamuru yoğurun, birlikte açın, teker teker kesin. Üç saat süren emeğin karşılığı, bir tabakta iki kişilik gurumdur.",
    category: "yemek",
    budget: "ekonomik",
    duration: "uzun",
    place: "evde",
  },
  {
    id: "di-034",
    title: "Sokak Lezzetleri Turu",
    description:
      "Şehrin meşhur sokak lezzetlerini tek rotada toplayın: bir stantta dürüm, bir köşede tatlı. Yürüye yürüye hem yer hem gezersiniz.",
    category: "yemek",
    budget: "ekonomik",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-035",
    title: "Dolapta Ne Varsa Yarışması",
    description:
      "Dolapta ne varsa masaya çıkarın; herkes kendi tabağını yaratsın. Jüri sizsiniz, ödül ise birlikte afiyetle yemek.",
    category: "yemek",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-036",
    title: "Balıkçuda Boğaz Gecesi",
    description:
      "Kumkapı ya da Beşiktaş'ta bir balıkçıya kurulun: soğuk mezeler, taze balık, bol sohbet. Üstte martılar, önde deniz; hesap sonra.",
    category: "yemek",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-037",
    title: "Evde Uzakdoğu Gecesi",
    description:
      "Çubuklar elde, sushi ve noodle tarifleri karşıda. Başta imkânsız görünen hamurlar, akşam sonunda büyük bir zafer tabağına dönüşecek.",
    category: "yemek",
    budget: "orta",
    duration: "uzun",
    place: "evde",
  },
  {
    id: "di-038",
    title: "Kafe Turu: Şehrin En İyi Tatlısı",
    description:
      "Üç kafe, üç tatlı, tek amaç: şehrin en iyisini bulmak. Puanlamayı ciddiyetle yapın, kazanan tatlıyı ertesi hafta tekrar ziyaret edin.",
    category: "yemek",
    budget: "orta",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-039",
    title: "Dondurmalı Akşam Yürüyüşü",
    description:
      "Birer külah alın, sahilde ya da parkta yürüyüşe çıkın. Dondurma erimeden hikâyenizi anlatmayı bitirmeye çalışın.",
    category: "yemek",
    budget: "ekonomik",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-040",
    title: "Evde Çikolata Yapımı",
    description:
      "Çikolataları benmari usulü eritin, kalıplara döküp kuru meyvelerle süsleyin. Yaptıklarınız hediye, artıkları ikinize ödül.",
    category: "yemek",
    budget: "orta",
    duration: "orta",
    place: "evde",
  },

  // ---------- Doğa ----------
  {
    id: "di-041",
    title: "Ormanda Termoslu Yürüyüş",
    description:
      "Belgrad Ormanı ya da en yakın kent ormanının patikalarına dalın, ara ara durup kuş seslerini dinleyin. Yürüyüş sonunda termos çayı sizi bekliyor.",
    category: "doga",
    budget: "ucretsiz",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-042",
    title: "Büyükada'da Bisiklet",
    description:
      "Vapurla adaya geçin, bisikletleri kiralayıp tepelere doğru pedal çevirin. Dönüşte liman simidi, hak edilir bir ödüldür.",
    category: "doga",
    budget: "ekonomik",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-043",
    title: "Klasik Piknik",
    description:
      "Bir battaniye, bir sepet ve sepete sığdırdığınız ne varsa. Çimene uzanıp bulutlara şekil vermek; en ucuz, en klasik, en güzel aktivite.",
    category: "doga",
    budget: "ucretsiz",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-044",
    title: "Sapanca Günü",
    description:
      "Göl kenarında bir kahvaltıyla başlayın, ardından orman yürüyüşü ve manzara noktaları. Bir saatlik yol, sizi mini bir tatile götürür.",
    category: "doga",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-045",
    title: "Balkon Bahçeciliği",
    description:
      "Saksılar, toprak ve birkaç fide alın; balkon bahçenizi birlikte kurun. Her sabah büyümeleri kontrol etmek, küçük ve tatlı bir ortak heyecandır.",
    category: "doga",
    budget: "ekonomik",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-046",
    title: "Şelale Rotası",
    description:
      "Size en yakın şelaleye bir gün ayırın: yol boyu çalma listesi, varışta su sesi. Islanmayı göze alıp yaklaşanlar, fotoğraflarda meşhur olur.",
    category: "doga",
    budget: "ekonomik",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-047",
    title: "Botanik Bahçesinde Gezinti",
    description:
      "Kokuları takip edin, en sevdiğiniz çiçeği seçin, ağaç altlarında fotoğraf çektirin. Şehrin ortasında saklı bir bahçe, size ait bir öğleden sonra.",
    category: "doga",
    budget: "ucretsiz",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-048",
    title: "Terrarium Yapımı",
    description:
      "Cam kavanozlar, mini bitkiler ve bir tutam hayal gücü: çalışma masanızın üstüne minik bir orman kurun. Sabahları camdan dünyaya gülümsemek bonus.",
    category: "doga",
    budget: "orta",
    duration: "orta",
    place: "evde",
  },

  // ---------- Kültürel ----------
  {
    id: "di-049",
    title: "Tarihi Yarımada Günü",
    description:
      "Sultanahmet'ten başlayıp Ayasofya, Yerebatan ve Kapalıçarşı rotasında yürüyün. Rehberlik sırayla; herkes kendi 'ayrıntısını' anlatsın.",
    category: "kulturel",
    budget: "orta",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-050",
    title: "Müze Günü",
    description:
      "Arkeoloji ya da güzel sanatlar müzesinde kaybolun. Aynı eserin önünde aynı anda duraksıyorsanız, ortak zevkiniz bulmuş demektir.",
    category: "kulturel",
    budget: "ekonomik",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-051",
    title: "Tiyatro Gecesi",
    description:
      "Şık giyinin, perdeler inmeden yerlerinizi alın, oyun sonrası kafede sahneyi tartışın. 'Benim yorumum şuydu' kısmı asıl eğlencedir.",
    category: "kulturel",
    budget: "ozel",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-052",
    title: "Sahaflar Çarşısında Hazine Avı",
    description:
      "Eski kitapların kokusu arasında birbirinize 'ilginç bir sayfa' bulun. Alışveriş şart değil; karıştırmak da gezmek sayılır.",
    category: "kulturel",
    budget: "ucretsiz",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-053",
    title: "Belgesel ve Tartışma Gecesi",
    description:
      "Bir belgesel seçip ışıkları kısın; bitince çay eşliğinde saatlerce tartışın. Fikir ayrılıkları da sevginin renkleridir.",
    category: "kulturel",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-054",
    title: "Türk Hamamı Günü",
    description:
      "Yüzyıllardır süren bir ritüelin parçası olun: kurna başı sohbet, köpük ve sıcak taş. Çıkıştaki limonata, geleneğin tatlı finalidir.",
    category: "kulturel",
    budget: "orta",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-055",
    title: "Aynı Romanı Birlikte Okumak",
    description:
      "Aynı romandan iki nüsha alın, her akşam birkaç sayfa okuyun, ertesi gün tahminlerinizi paylaşın. Kitap kulübünün en tatlısı, iki kişilik olandır.",
    category: "kulturel",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-056",
    title: "Konser Gecesi",
    description:
      "Şehir orkestrasının ya da sevdiğiniz bir sanatçının konserine gidin. Aynı parçada aynı anda titremek, paha biçilemez bir ortak andır.",
    category: "kulturel",
    budget: "ozel",
    duration: "kisa",
    place: "disarida",
  },

  // ---------- Gece ----------
  {
    id: "di-057",
    title: "Tepede Yıldız İzleme",
    description:
      "Şehir ışıklarından uzak bir tepe bulun, battaniyeleri serin ve gökyüzünü birlikte tarayın. Dilek tutmayı unutmayın; aynı şeyi dileseniz hiç fena olmaz.",
    category: "gece",
    budget: "ucretsiz",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-058",
    title: "Sahilde Gece Yürüyüşü",
    description:
      "Gece yarısı deniz kenarında yürüyün: ışıklar, rüzgâr ve ayak sesleriniz. Konuşmasanız da olur; yan yana yürümek de bir sohbettir.",
    category: "gece",
    budget: "ucretsiz",
    duration: "kisa",
    place: "disarida",
  },
  {
    id: "di-059",
    title: "Evde Şarap ve Sohbet Gecesi",
    description:
      "Bir kadeh, kısık bir müzik ve telefonlardan uzak bir masa. Gecenin sonunda kartpostal yazacak kadar şey konuşmuş olabilirsiniz.",
    category: "gece",
    budget: "orta",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-060",
    title: "Evde Kokteyl Denemeleri",
    description:
      "Bir iki tarif seçin, blenderi çalıştırın, bardakları süsleyin. Kokteyllerinize isim koyma töreni de yapın; 'İkimiz Özel' bu akşam menüde.",
    category: "gece",
    budget: "orta",
    duration: "orta",
    place: "evde",
  },
  {
    id: "di-061",
    title: "Stand-up Gecesi",
    description:
      "Biletleri alın, ön sıralara cesaretle oturun. Ortak kahkaha, ilişkinin en ucuz terapisidir; yanak ağrısı hoş bir hatıradır.",
    category: "gece",
    budget: "ozel",
    duration: "orta",
    place: "disarida",
  },
  {
    id: "di-062",
    title: "Meyhane Akşamı",
    description:
      "Mezeler sofraya, müzik kulağa. Meyhane sofrasının asıl yemeği, iki kadeh arasındaki sohbettir.",
    category: "gece",
    budget: "ozel",
    duration: "uzun",
    place: "disarida",
  },
  {
    id: "di-063",
    title: "Türk Kahvesi ve Fal Gecesi",
    description:
      "Kahveleri demleyin, fincanları kapatın ve sırayla açın. 'Şayet'i bir yana bırakın; falın gerçek konusu, karşınızdaki kişiyi daha derinden tanımaktır.",
    category: "gece",
    budget: "ucretsiz",
    duration: "kisa",
    place: "evde",
  },
  {
    id: "di-064",
    title: "Açık Hava Sineması",
    description:
      "Yaz akşamının klasiği: iki sandalye, bir battaniye, perdede güzel bir film. Film arasında yıldızlara bakmak, salon sinemasında yok.",
    category: "gece",
    budget: "ekonomik",
    duration: "orta",
    place: "disarida",
  },
];

export const LOVE_QUOTES: LoveQuote[] = [
  // ---------- Türk şairlerinden gerçek diziler ----------
  { id: "q-001", text: "Aşkın aldı benden beni, bana seni gerek seni.", author: "Yunus Emre" },
  { id: "q-002", text: "Ben yürürüm yane yane, bana seni gerek seni.", author: "Yunus Emre" },
  { id: "q-003", text: "Güzelliğin on para etmez, bu bendeki aşk olmasa.", author: "Yunus Emre" },
  {
    id: "q-004",
    text: "Gelin tanış olalım, işi kolay kılalım; sevelim sevilelim, dünya kimseye kalmaz.",
    author: "Yunus Emre",
  },
  { id: "q-005", text: "Bir ben vardır bende, benden içeri.", author: "Yunus Emre" },
  { id: "q-006", text: "Yaratılanı severiz, yaratandan ötürü.", author: "Yunus Emre" },
  { id: "q-007", text: "Ben gelmedim dava için, benim işim sevi için.", author: "Yunus Emre" },
  { id: "q-008", text: "Bir kez gönül yıktın ise, bu kıldığın namaz değil.", author: "Yunus Emre" },
  { id: "q-009", text: "Ya olduğun gibi görün, ya göründüğün gibi ol.", author: "Mevlana" },
  { id: "q-010", text: "Gel, gel, ne olursan ol yine gel.", author: "Mevlana" },
  {
    id: "q-011",
    text: "Dünle beraber gitti cancağızım, yeni bir şeyler söylemeye gel.",
    author: "Mevlana",
  },
  {
    id: "q-012",
    text: "Ne kadar bilirsen bil, söylediklerin karşındakinin anlayabildiği kadardır.",
    author: "Mevlana",
  },
  { id: "q-013", text: "Seni düşünmek güzel şey, ümitli şey.", author: "Nâzım Hikmet" },
  {
    id: "q-014",
    text: "Yaşamak bir ağaç gibi tek ve hür ve bir orman gibi kardeşçesine...",
    author: "Nâzım Hikmet",
  },
  { id: "q-015", text: "Yalnızlık paylaşılmaz; paylaşılsa yalnızlık olmaz.", author: "Özdemir Asaf" },
  { id: "q-016", text: "Sana gitme demeyeceğim; üşüyorsun, ceketimi al.", author: "Özdemir Asaf" },
  { id: "q-017", text: "Ayrılık, sevdaya dahildir.", author: "Cemal Süreya" },
  {
    id: "q-018",
    text: "Gözlerin gözlerime değince, felâketim olurdu, ağlardım.",
    author: "Can Yücel",
  },

  // ---------- Anonim sözler, atasözleri ve türkü sözü tarzı dizeler ----------
  { id: "q-019", text: "İki gönül bir olursa, samanlık seyran olur.", author: "Anonim" },
  { id: "q-020", text: "Gülü seven, dikenine katlanır.", author: "Anonim" },
  { id: "q-021", text: "Bir elin nesi var, iki elin sesi var.", author: "Anonim" },
  { id: "q-022", text: "Yol uzun olsun, yoldaş güzel.", author: "Anonim" },
  { id: "q-023", text: "Elin ele değince yollar kısalır.", author: "Anonim" },
  { id: "q-024", text: "Gönül bir kuştur, sevdiği dalda dinlenir.", author: "Anonim" },
  { id: "q-025", text: "İki kalp birbirini severse, kış günü bile bahara döner.", author: "Anonim" },
  { id: "q-026", text: "Sevmek kolaydır; sevmeyi her gün yenilemek ustalıktır.", author: "Anonim" },
  {
    id: "q-027",
    text: "Gönül ferman dinlemez; sevgi, aklın çizdiği sınırları tanımaz.",
    author: "Anonim",
  },
  {
    id: "q-028",
    text: "Kalpten kalpe uzanan bir yol vardır; haritada görünmez ama hep oradadır.",
    author: "Anonim",
  },
  { id: "q-029", text: "Aşk, en sıradan günü bayrama çeviren büyüdür.", author: "Anonim" },
  { id: "q-030", text: "İyi ki varsın demek, bazen bütün şiirlerden daha güzeldir.", author: "Anonim" },
  {
    id: "q-031",
    text: "Sevdiğinle gülmek güzeldir; onunla ağlamayı göze almak, sevginin en derin kanıtıdır.",
    author: "Anonim",
  },
  {
    id: "q-032",
    text: "Aynı pencereden yıllarca aynı manzaraya bakıp doymamak, aşktır.",
    author: "Anonim",
  },
  {
    id: "q-033",
    text: "Bir bardak çay, doğru kişiyle içilince bütün bir öğleden sonraya bedeldir.",
    author: "Anonim",
  },
  { id: "q-034", text: "Sevda, gözle değil yürekle bakmaktır.", author: "Anonim" },
  { id: "q-035", text: "İnsan sevince güzelleşir; seven göz, hissettiğini görür.", author: "Anonim" },
  { id: "q-036", text: "Sevgi, ekmeği ikiye bölüp daha lezzetli bulmaktır.", author: "Anonim" },
  {
    id: "q-037",
    text: "Aşk, sabah gözlerini açtığında aklına ilk gelen kişiye 'iyi ki' demektir.",
    author: "Anonim",
  },
  { id: "q-038", text: "Yârin gölgesi, yaz sıcağında serinliktir.", author: "Anonim" },
  { id: "q-039", text: "Aşk, iki kalbin birbirine 'ben buradayım' demesidir.", author: "Anonim" },
  { id: "q-040", text: "Bir ömür, doğru kişiyle paylaşınca hiç uzun gelmez.", author: "Anonim" },
];
