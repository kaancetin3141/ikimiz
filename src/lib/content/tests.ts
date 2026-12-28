import type { ArtName } from "@/lib/art/art";

// Eğlence ve sohbet içindir; hiçbiri klinik ya da bilimsel ölçüm değildir.

interface Base {
  id: string;
  title: string;
  art: ArtName;
  desc: string;
  group: "Aşk ve ilişki" | "Kendini tanı" | "Eğlencelik" | "Zihin";
}
/** Cümlelere 1-4 arası katılım; -1 olanlar ters puanlanır */
export interface ScaleTest extends Base {
  kind: "olcek";
  items: [string, 1 | -1][];
  results: { min: number; title: string; text: string }[];
}
/** Her seçenek sırasıyla aynı tipe aittir */
export interface TypeTest extends Base {
  kind: "tip";
  types: { title: string; text: string }[];
  items: { q: string; o: string[] }[];
}
/** Doğru cevaplı sorular */
export interface QuizTest extends Base {
  kind: "dogru";
  items: { q: string; o: string[]; a: number; why: string }[];
  results: { min: number; title: string; text: string }[];
}
export type FunTest = ScaleTest | TypeTest | QuizTest;

export const SCALE = ["Hiç bana göre değil", "Biraz", "Çoğunlukla", "Tam ben"];

export const TESTS: FunTest[] = [
  {
    id: "ask-seviyesi", kind: "olcek", group: "Aşk ve ilişki", title: "Ne Kadar Âşıksın?", art: "yuz-asik", desc: "Kalbin gerçekten nerede?",
    items: [["Güzel bir şey olunca ilk ona anlatmak istiyorum.", 1], ["Mesajı gelince yüzüm gülüyor.", 1], ["Onsuz planlar bana eksik geliyor.", 1], ["Bir gün konuşmasak fark etmem.", -1], ["Kokusunu, sesini uzaktayken özlüyorum.", 1], ["Kusurları bile bana sevimli geliyor.", 1], ["Gelecek hayallerimde hep o var.", 1], ["Aklıma gün içinde pek gelmiyor.", -1], ["Onun mutluluğu için kendi planımı değiştiririm.", 1], ["Şarkılar bana onu hatırlatıyor.", 1]],
    results: [{ min: 80, title: "Sırılsıklam âşık", text: "Kalbin çoktan yerleşmiş. Bunu ona bugün açıkça söyle, duymak hoşuna gidecek." }, { min: 55, title: "Kalbin dolu dolu", text: "Sevgin sağlam ve sakin. Heyecanı canlı tutmak için küçük sürprizler sana göre." }, { min: 30, title: "Isınıyor", text: "Hoşlanıyorsun ama temkinlisin. Acele etme, birlikte geçirdiğiniz vakit yolu gösterir." }, { min: 0, title: "Kalp dinlenmede", text: "Şu sıralar aşk önceliğin değil. Bunu kendine ve ona dürüstçe söylemek en güzeli." }],
  },
  {
    id: "kiskanclik", kind: "olcek", group: "Aşk ve ilişki", title: "Kıskançlık Testi", art: "goz", desc: "Bir gözün hep üstünde mi?",
    items: [["Biriyle samimi konuşması beni huzursuz eder.", 1], ["Çevrimiçi olup yazmazsa aklım takılır.", 1], ["Eski ilişkilerini hiç merak etmem.", -1], ["Fotoğrafını kimlerin beğendiğine bakarım.", 1], ["Bensiz plan yapması beni bozmaz.", -1], ["Telefonuna bakmak aklımdan geçer.", 1], ["İçime bir şüphe düşerse hemen sorarım.", 1], ["Ona sonuna kadar güvenirim.", -1], ["Bir isim sık geçince dikkatimi çeker.", 1], ["İlgisi azalınca birini düşünürüm.", 1]],
    results: [{ min: 75, title: "Radar açık", text: "Kıskançlığın seni yoruyor olabilir. Kontrol etmek yerine neye ihtiyacın olduğunu söylemeyi dene." }, { min: 50, title: "Tatlı sert", text: "Önemsediğini belli ediyorsun. Sınırını konuşarak çizersen ikiniz de rahat edersiniz." }, { min: 25, title: "Dengeli", text: "Merak ediyorsun ama boğmuyorsun. Güvenin ilişkinize iyi geliyor." }, { min: 0, title: "Rahat kalp", text: "Neredeyse hiç kıskanmıyorsun. Bazen küçük bir merak belirtisi ona değerli hissettirebilir." }],
  },
  {
    id: "uyum", kind: "olcek", group: "Aşk ve ilişki", title: "Çift Uyumu", art: "cift", desc: "Günlük hayatta ne kadar aynı frekanstasınız?",
    items: [["Tartışsak da aynı gün konuşup çözeriz.", 1], ["Para konusunda benzer düşünürüz.", 1], ["Birbirimizin ailesiyle iyi anlaşırız.", 1], ["Boş zamanda yapacak ortak bir şey bulamayız.", -1], ["Sessiz kalmak bile rahat hissettirir.", 1], ["Gelecekten benzer şeyler bekleriz.", 1], ["Aynı şeylere güleriz.", 1], ["Söylediklerim çoğu zaman yanlış anlaşılır.", -1], ["Birbirimizin alanına saygı duyarız.", 1], ["Zor günde ilk desteğim odur.", 1]],
    results: [{ min: 80, title: "Aynı şarkının iki sesi", text: "Birbirinizi tamamlıyorsunuz. Bu uyumu sıradan sayma, ara sıra teşekkür et." }, { min: 55, title: "İyi takım", text: "Temeliniz sağlam. Düşük puan verdiğin iki maddeyi bu hafta konuşun." }, { min: 30, title: "Ayar gerekiyor", text: "Farklarınız çok ama bu kötü değil. Birbirinizi dinlemeye haftada bir saat ayırın." }, { min: 0, title: "Ayrı frekans", text: "Şu sıralar birbirinize ulaşmakta zorlanıyorsunuz. Suçlamadan konuşmak iyi bir ilk adım." }],
  },
  {
    id: "kirmizi", kind: "olcek", group: "Aşk ve ilişki", title: "Kırmızı Bayrak Testi", art: "patlama", desc: "İlişkinde dikkat edilecek işaretler var mı?",
    items: [["Kiminle görüştüğümü denetlemeye çalışır.", 1], ["Hata yaptığında özür diler.", -1], ["Beni başkalarının yanında küçük düşürür.", 1], ["Hayır dediğimde kabul eder.", -1], ["Telefonumu izinsiz karıştırır.", 1], ["Öfkelenince ondan çekinirim.", 1], ["Arkadaşlarımdan uzaklaşmamı ister.", 1], ["Başarılarıma sevinir.", -1], ["Her tartışmada suçlu ben çıkarım.", 1], ["Yanında kendim gibi davranabilirim.", -1]],
    results: [{ min: 60, title: "Ciddi işaretler var", text: "Cevapların seni yoran ve belki korkutan bir ilişkiyi anlatıyor. Güvendiğin birine anlat; tek başına taşımak zorunda değilsin." }, { min: 35, title: "Dikkat etmen gereken yerler var", text: "Bazı davranışlar sınırını aşıyor. Neyin seni üzdüğünü net söyle ve tepkisine bak." }, { min: 15, title: "Ufak pürüzler", text: "Büyük bir sorun görünmüyor. Küçük rahatsızlıkları biriktirmeden konuşun." }, { min: 0, title: "Gönlün rahat olsun", text: "Saygı ve güven var. Böyle devam." }],
  },
  {
    id: "yesil", kind: "olcek", group: "Aşk ve ilişki", title: "Yeşil Bayrak Testi", art: "filiz", desc: "Sen nasıl bir partnersin?",
    items: [["Söz verdiğim saatte orada olurum.", 1], ["Dinlerken telefonu bırakırım.", 1], ["Haksızsam kabul ederim.", 1], ["Küsünce günlerce konuşmam.", -1], ["Onun arkadaşlarına saygı duyarım.", 1], ["Küçük şeyler için de teşekkür ederim.", 1], ["Sınır koyduğunda darılırım.", -1], ["Kötü gününde yanında olurum.", 1], ["Başarısını kıskanmadan kutlarım.", 1], ["Sırlarını başkasına anlatırım.", -1]],
    results: [{ min: 80, title: "Yemyeşil", text: "Yanında güvende hissedilen birisin. Aynı özeni kendinden de esirgeme." }, { min: 55, title: "Güzel yolda", text: "İyi niyetin belli. Bir iki alışkanlığı düzeltsen tam olacak." }, { min: 0, title: "Biraz su lazım", text: "Sevgin var ama göstermekte zorlanıyorsun. Bu hafta tek bir maddeyi seç ve dene." }],
  },
  {
    id: "sevgi-dili", kind: "tip", group: "Aşk ve ilişki", title: "Sevgini Nasıl Gösterirsin?", art: "kalpler", desc: "Sözle mi, dokunuşla mı, emekle mi?",
    types: [{ title: "Sözlerle", text: "Güzel bir cümle sana günlerce yeter. Partnerine, seni neyin mutlu ettiğini örnek cümlelerle söyle." }, { title: "Birlikte geçen zamanla", text: "Senin için aşk, bölünmemiş ilgidir. Telefonsuz bir akşam sana hediye gibi gelir." }, { title: "Yardım ederek", text: "Yapılan çay, taşınan poşet, halledilen iş: sen sevgiyi emekte görürsün." }, { title: "Dokunarak", text: "El ele yürümek, sarılmak seni sakinleştirir. Yakınlık senin güven dilin." }],
    items: [{ q: "Zor bir günün sonunda ne istersin?", o: ["Seninle gurur duyuyorum denmesini", "Yanımda oturup dinlemesini", "Yemeği hazırlamasını", "Uzun uzun sarılmasını"] }, { q: "Yıldönümünde en güzeli?", o: ["El yazısı mektup", "Baş başa bir gün", "Her şeyi onun planlaması", "Dans etmek"] }, { q: "Onu özleyince ne yaparsın?", o: ["Uzun mesaj yazarım", "Görüşme planı yaparım", "Ona bir şey hazırlarım", "Kazağına sarılırım"] }, { q: "Seni en çok ne kırar?", o: ["Sert bir söz", "Hep meşgul olması", "Yardım etmemesi", "Soğuk durması"] }, { q: "Barışmanın en iyi yolu?", o: ["Açıkça özür dilemek", "Birlikte yürüyüşe çıkmak", "Gönül alacak bir iş yapmak", "Elini tutmak"] }, { q: "Sıradan bir salı akşamı ne seni mutlu eder?", o: ["Beklenmedik bir iltifat", "Birlikte dizi izlemek", "Çayın hazır gelmesi", "Omzuna yaslanmak"] }, { q: "Arkadaşların onu nasıl anlatsın istersin?", o: ["Senden hep güzel bahsediyor", "Hep birliktesiniz", "Her işine koşuyor", "Elini hiç bırakmıyor"] }],
  },
  {
    id: "baglanma", kind: "tip", group: "Aşk ve ilişki", title: "Yakınlık Tarzın", art: "sarilma", desc: "Biri yaklaşınca ne yaparsın?",
    types: [{ title: "Güvenli liman", text: "Yakınlık da mesafe de seni korkutmaz. İhtiyacını söyler, onunkini duyarsın." }, { title: "Hassas anten", text: "Küçük değişimleri hemen sezersin. İçin sıkışınca tahmin etmek yerine sormak seni rahatlatır." }, { title: "Bağımsız ruh", text: "Alanına düşkünsün. Uzaklaşmak istediğinde bunu söylersen karşındaki yanlış anlamaz." }, { title: "Gelgit", text: "Hem çok istersin hem geri çekilirsin. Küçük ve düzenli adımlar sana iyi gelir." }],
    items: [{ q: "Mesajına saatlerce cevap gelmedi.", o: ["İşi vardır derim", "Bir şey mi oldu diye düşünürüm", "Fark etmem bile", "Hem merak eder hem yazmam"] }, { q: "Sana sırrını anlattı.", o: ["Ben de anlatırım", "Daha çok bağlanırım", "Biraz gerilirim", "Sevinir ama ürkerim"] }, { q: "Tartışmadan sonra...", o: ["Sakinleşip konuşurum", "Hemen barışmak isterim", "Yalnız kalmak isterim", "Bir yaklaşır bir uzaklaşırım"] }, { q: "Birlikte yaşama fikri?", o: ["Güzel bir adım", "Keşke yarın olsa", "Alanım daralır mı?", "Hem isterim hem korkarım"] }, { q: "Seni sevdiğini söyleyince...", o: ["İçim ısınır", "Tekrar duymak isterim", "Konuyu değiştiririm", "İnanmakta zorlanırım"] }, { q: "Bir hafta sonu ayrısınız.", o: ["İkimize de iyi gelir", "Sürekli yazışırım", "Tadını çıkarırım", "İlk gün rahat, sonra kötü"] }],
  },
  {
    id: "iletisim", kind: "tip", group: "Kendini tanı", title: "Tartışırken Kimsin?", art: "konusma", desc: "Kavganın ortasındaki hâlin.",
    types: [{ title: "Arabulucu", text: "Ortamı yumuşatırsın. Ama kendi kırgınlığını da masaya koymayı unutma." }, { title: "Avukat", text: "Kanıtların hazır. Haklı çıkmak ile anlaşılmak arasında seçim yapman gerekebilir." }, { title: "Sessiz film", text: "Susarak anlatırsın. Karşındaki altyazı göremez, bir cümle bile yeter." }, { title: "Havai fişek", text: "Parlar ve sönersin. On dakika ara vermek sana çok şey kazandırır." }],
    items: [{ q: "Sesi yükseldi.", o: ["Sakin konuşalım derim", "Mantık hatasını söylerim", "Odadan çıkarım", "Ben de yükseltirim"] }, { q: "Haksız olduğunu anladın.", o: ["Hemen özür dilerim", "Ama sen de derim", "Sessizce telafi ederim", "Güler geçerim"] }, { q: "Eski konular açıldı.", o: ["Bugüne dönelim derim", "Tarih ve saat veririm", "Dinlemeyi bırakırım", "Ben de açarım"] }, { q: "Mesajla tartışıyorsunuz.", o: ["Arayayım mı derim", "Uzun uzun yazarım", "Görüldü bırakırım", "Art arda on mesaj atarım"] }, { q: "Barışınca...", o: ["Ne öğrendik diye sorarım", "Haklı olduğumu hatırlatırım", "Hiç olmamış gibi davranırım", "Sarılırım"] }],
  },
  {
    id: "duygusal-zeka", kind: "olcek", group: "Kendini tanı", title: "Duygu Okuryazarlığı", art: "yuz-dusunen", desc: "Kendi duygunu ve karşındakini ne kadar anlıyorsun?",
    items: [["Ne hissettiğimi adıyla söyleyebilirim.", 1], ["Karşımdakinin yüzünden modunu anlarım.", 1], ["Öfkeliyken karar vermem.", 1], ["Eleştiri alınca hemen savunmaya geçerim.", -1], ["Birinin üzüldüğünü ona sormadan fark ederim.", 1], ["Duygularımın beni yönettiğini hissederim.", -1], ["Hata yapınca kendime de anlayış gösteririm.", 1], ["Farklı düşünen birini dinleyebilirim.", 1], ["Ağlayan birinin yanında ne yapacağımı bilemem.", -1], ["Gerekirse yardım isterim.", 1]],
    results: [{ min: 75, title: "Kalp kulağı açık", text: "Hem kendini hem çevreni iyi duyuyorsun. İnsanlar yanında rahat eder." }, { min: 45, title: "Gelişen kulak", text: "Çoğu zaman anlıyorsun, bazen acele ediyorsun. Cevap vermeden önce bir nefes al." }, { min: 0, title: "Yeni başlayan", text: "Duyguları konuşmak sana zor geliyor. Günde bir kez ne hissettiğini yazmak iyi bir başlangıç." }],
  },
  {
    id: "stres", kind: "tip", group: "Kendini tanı", title: "Stresle Baş Etme Tarzın", art: "yuz-stresli", desc: "Bunalınca ne yaparsın?",
    types: [{ title: "Planlayıcı", text: "Liste yapınca rahatlarsın. Listeye dinlenmeyi de yaz." }, { title: "Paylaşan", text: "Anlatınca hafiflersin. Seni dinleyenlere arada nasıl olduklarını sor." }, { title: "Hareketli", text: "Yürüyünce, temizlik yapınca açılırsın. Bedenin senin en iyi ilacın." }, { title: "Kabuğuna çekilen", text: "Yalnızlık seni toparlar. Gitmeden önce ne zaman döneceğini söyle." }],
    items: [{ q: "Yarın önemli bir gün.", o: ["Her şeyi yazarım", "Birini ararım", "Yürüyüşe çıkarım", "Erkenden odama geçerim"] }, { q: "Planın bozuldu.", o: ["Yenisini yaparım", "Söylenirim", "Başka işe girişirim", "Eve dönerim"] }, { q: "Kötü bir haber aldın.", o: ["Ne yapılabilir diye bakarım", "Hemen anlatırım", "Yerimde duramam", "Yalnız kalmak isterim"] }, { q: "Hafta sonu nasıl dinlenirsin?", o: ["Programlı", "Arkadaşlarla", "Spor ya da doğada", "Evde, sessizce"] }, { q: "Uyuyamadın.", o: ["Yarını planlarım", "Birine yazarım", "Kalkıp ortalığı toplarım", "Müzik açıp uzanırım"] }],
  },
  {
    id: "flort", kind: "tip", group: "Eğlencelik", title: "Flört Tarzın", art: "opucuk", desc: "Beğenince nasıl belli edersin?",
    types: [{ title: "Şair", text: "Kelimelerle büyülersin. Bazen kısa bir “özledim” de yeter." }, { title: "Komedyen", text: "Güldürerek kalbe girersin. Ciddi anlarda şakayı bir dakika beklet." }, { title: "Gizemli", text: "Az konuşur, çok bakarsın. Karşındaki bazen net bir işaret bekler." }, { title: "Dobra", text: "Beğendiysen söylersin. Cesaretin çekici, sadece ritmi karşındakine de bırak." }],
    items: [{ q: "Hoşlandığın kişi hikâye attı.", o: ["Güzel bir cümle yazarım", "Espri yaparım", "Sadece bakarım", "Kahve içelim mi derim"] }, { q: "İlk buluşmada...", o: ["İltifat ederim", "Güldürürüm", "Dinlerim", "Tekrar görüşelim derim"] }, { q: "Hediye seçerken...", o: ["Not eklerim", "Komik bir şey alırım", "Anlamını o çözsün isterim", "Ne istediğini sorarım"] }, { q: "Kıskanınca...", o: ["Şarkı sözü paylaşırım", "Laf sokarım ama şakayla", "Sessizleşirim", "Kıskandım derim"] }, { q: "Teklif etmen gerekse...", o: ["Mektup yazarım", "Oyun hazırlarım", "Doğru anı beklerim", "Direkt sorarım"] }],
  },
  {
    id: "hangi-cift", kind: "tip", group: "Eğlencelik", title: "Nasıl Bir Çiftsiniz?", art: "ayicik", desc: "Evde, yolda, sofrada siz.",
    types: [{ title: "Battaniye çifti", text: "Mutluluğunuz kanepede başlar. Arada pencereyi açın, dışarısı da güzel." }, { title: "Bavul çifti", text: "Bir sonraki yolculuk hep planlı. Yolda kavga edip manzarada barışırsınız." }, { title: "Sofra çifti", text: "Aşkınız mideden geçer. Yeni tarif, yeni mekan: sizin randevunuz bu." }, { title: "Sahne çifti", text: "Nereye gitseniz ortam değişir. Baş başa sessiz bir akşam da size iyi gelir." }],
    items: [{ q: "Cuma akşamı?", o: ["Film ve battaniye", "Yola çıkarız", "Yeni bir yer deneriz", "Arkadaşlarla buluşuruz"] }, { q: "En çok fotoğrafınız nerede?", o: ["Evde", "Yolda", "Masada", "Kalabalıkta"] }, { q: "Kavga konunuz?", o: ["Hangi dizi", "Hangi rota", "Ne yesek", "Kim geç kaldı"] }, { q: "İdeal hediye?", o: ["Yumuşak battaniye", "Uçak bileti", "Tencere takımı", "Konser bileti"] }, { q: "Pazar sabahı?", o: ["Öğlene kadar uyku", "Erkenden gezi", "Uzun kahvaltı", "Misafirli kahvaltı"] }],
  },
  {
    id: "hangi-sehir", kind: "tip", group: "Eğlencelik", title: "Ruhun Hangi Şehirde?", art: "sehir", desc: "Türkiye'den bir şehir seç, seni anlatsın.",
    types: [{ title: "İstanbul", text: "Kalabalıkta canlanırsın, aynı günde iki ayrı hayat yaşarsın." }, { title: "İzmir", text: "Rahat, güler yüzlü, aceleden hoşlanmaz. Denize bakınca dertlerin azalır." }, { title: "Trabzon", text: "Hızlı, esprili, inatçı. Havan bir anda değişir ama kalbin sıcaktır." }, { title: "Mardin", text: "Sakin ve derin. Hikâyesi olan her şeyi seversin." }],
    items: [{ q: "Yağmur başladı.", o: ["Taksi ararım", "Bir kafeye otururum", "Islanırım, ne olacak", "Pencereden izlerim"] }, { q: "Akşam yemeği?", o: ["Yolda bir şeyler", "Ot ve balık", "Sıcak, bol tereyağlı", "Uzun sofra"] }, { q: "Seni ne yorar?", o: ["Can sıkıntısı", "Acele", "Beklemek", "Gürültü"] }, { q: "Arkadaşların sana ne der?", o: ["Hiç durmuyor", "Çok rahat", "Çok komik", "Çok bilge"] }, { q: "Bir ev seçsen?", o: ["Merkezde küçük daire", "Balkonlu, deniz gören", "Yaylada ahşap ev", "Taş duvarlı, avlulu"] }],
  },
  {
    id: "kahve", kind: "tip", group: "Eğlencelik", title: "Hangi Kahvesin?", art: "kahve", desc: "Fincanda sen varsın.",
    types: [{ title: "Türk kahvesi", text: "Geleneksel, sohbeti uzun, falı eksik olmayan birisin." }, { title: "Espresso", text: "Kısa, net ve etkili. Lafı dolandırmazsın." }, { title: "Sütlü kahve", text: "Yumuşak ve uyumlusun. Herkesle iyi geçinirsin." }, { title: "Buzlu kahve", text: "Enerjik ve yenilikçi. Kurallar sana göre öneridir." }],
    items: [{ q: "Sabah nasıl uyanırsın?", o: ["Yavaş, sohbetle", "Anında", "Nazlanarak", "Müzikle"] }, { q: "Mesajların?", o: ["Uzun ve özenli", "Tamam.", "Bol kalpli", "Ses kaydı"] }, { q: "Bir sorun çıkınca?", o: ["Büyüklere danışırım", "Hemen çözerim", "Herkesi sakinleştiririm", "Başka yol denerim"] }, { q: "Giyim tarzın?", o: ["Klasik", "Sade", "Yumuşak renkler", "Bugün ne istersem"] }],
  },
  {
    id: "mantik", kind: "dogru", group: "Zihin", title: "Mantık Testi", art: "beyin", desc: "On soru: örüntü, dikkat ve akıl yürütme.",
    items: [
      { q: "2, 6, 12, 20, 30, ?", o: ["36", "40", "42", "44"], a: 2, why: "Farklar 4, 6, 8, 10, 12 diye artıyor." },
      { q: "1, 1, 2, 3, 5, 8, ?", o: ["11", "12", "13", "15"], a: 2, why: "Her sayı önceki ikisinin toplamı." },
      { q: "Bir raket ve top 110 lira. Raket toptan 100 lira pahalı. Top kaç lira?", o: ["5", "10", "15", "20"], a: 0, why: "Top 5, raket 105 lira." },
      { q: "Bütün güller çiçektir. Bazı çiçekler çabuk solar. Hangisi kesindir?", o: ["Bazı güller çabuk solar", "Bütün çiçekler güldür", "Güller çiçektir", "Güller solmaz"], a: 2, why: "Yalnızca bu, verilen bilginin kendisi." },
      { q: "5 makine 5 dakikada 5 parça üretiyor. 100 makine 100 parçayı kaç dakikada üretir?", o: ["1", "5", "20", "100"], a: 1, why: "Her makine bir parçayı 5 dakikada yapar." },
      { q: "3, 9, 27, 81, ?", o: ["162", "210", "243", "324"], a: 2, why: "Her sayı üçle çarpılıyor." },
      { q: "Bugün çarşamba ise 100 gün sonra hangi gün?", o: ["Perşembe", "Cuma", "Cumartesi", "Pazartesi"], a: 1, why: "100, 7'ye bölününce 2 kalır: çarşambadan iki gün sonra." },
      { q: "Göldeki nilüferler her gün iki katına çıkıyor ve 48. günde gölü kaplıyor. Yarısını ne zaman kaplar?", o: ["12. gün", "24. gün", "36. gün", "47. gün"], a: 3, why: "Bir gün önce yarısı kadardır." },
      { q: "Ali Can'dan uzun, Can Ece'den uzun. En kısa kim?", o: ["Ali", "Can", "Ece", "Bilinemez"], a: 2, why: "Sıra Ali, Can, Ece." },
      { q: "Saat 3.15'te akrep ile yelkovan arasındaki açı kaç derecedir?", o: ["0", "7,5", "15", "30"], a: 1, why: "Akrep çeyrek saatte 7,5 derece ilerler." },
    ],
    results: [{ min: 80, title: "Keskin zekâ", text: "Tuzak soruları bile yakaladın." }, { min: 50, title: "Sağlam mantık", text: "İyi iş. Yanlışların çoğu acele etmekten." }, { min: 0, title: "Isınma turu", text: "Bu sorular ilk anda yanıltır. Açıklamaları okuyup tekrar dene." }],
  },
  {
    id: "dikkat", kind: "dogru", group: "Zihin", title: "Dikkat Testi", art: "goz", desc: "Acele edersen kaçırırsın.",
    items: [
      { q: "Hangi kelime diğerlerinden farklı yazılmış: kırmızı, kırmızı, kırmzı, kırmızı", o: ["Birinci", "İkinci", "Üçüncü", "Dördüncü"], a: 2, why: "Üçüncüde bir harf eksik." },
      { q: "Bir yılda kaç ayda 28 gün vardır?", o: ["1", "2", "6", "12"], a: 3, why: "Her ayın en az 28 günü vardır." },
      { q: "Yarışta ikinciyi geçtin. Kaçıncı oldun?", o: ["Birinci", "İkinci", "Üçüncü", "Sonuncu"], a: 1, why: "Geçtiğin kişinin yerini alırsın." },
      { q: "“ANKARA” kelimesinde kaç A var?", o: ["2", "3", "4", "1"], a: 1, why: "A-n-k-A-r-A." },
      { q: "1'den 100'e kadar yazınca 9 rakamı kaç kez yazılır?", o: ["10", "11", "19", "20"], a: 3, why: "On tane birler, on tane onlar basamağında." },
      { q: "Karanlık odada mum, gaz lambası ve soba var, tek kibritin var. Önce neyi yakarsın?", o: ["Mumu", "Lambayı", "Sobayı", "Kibriti"], a: 3, why: "Önce kibrit yanmalı." },
      { q: "Ayşe'nin babasının beş kızı var: Lale, Lole, Lile, Lüle ve...", o: ["Lule", "Ayşe", "Lele", "Lola"], a: 1, why: "Soru zaten Ayşe'nin babasını anlatıyor." },
      { q: "Yarısı 7 olan sayının iki katı kaçtır?", o: ["14", "21", "28", "7"], a: 2, why: "Sayı 14, iki katı 28." },
    ],
    results: [{ min: 80, title: "Kartal gözü", text: "Hiçbir ayrıntı kaçmıyor." }, { min: 50, title: "Uyanık", text: "İyi yakaladın, bir iki tuzak seni şaşırttı." }, { min: 0, title: "Biraz dalgın", text: "Soruyu ikinci kez okumak puanını hemen yükseltir." }],
  },
];

export const scaleScore = (t: ScaleTest, a: number[]) =>
  Math.round((t.items.reduce((s, [, sign], i) => s + (sign === 1 ? a[i] : 3 - a[i]), 0) / (t.items.length * 3)) * 100);

/** Cevaplardan sonuç; eşitlikte önce gelen tip kazanır */
export function testResult(t: FunTest, a: number[]): { title: string; text: string; pct: number | null } {
  if (t.kind === "tip") {
    const n = t.types.map((_, k) => a.filter((x) => x === k).length);
    return { ...t.types[n.indexOf(Math.max(...n))], pct: null };
  }
  const pct = t.kind === "olcek" ? scaleScore(t, a) : Math.round((t.items.filter((q, i) => q.a === a[i]).length / t.items.length) * 100);
  const r = t.results.find((x) => pct >= x.min)!;
  return { title: r.title, text: r.text, pct };
}
