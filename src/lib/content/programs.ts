// Rehberli programlar: her gün bir küçük adım, bir de konuşma sorusu.
// Metinler bu uygulama için yazıldı. Tamamlanan günler ChallengeDone tablosunda
// `pr-<program>-<gün>` anahtarıyla durur; anahtarlar bu yüzden değişmemeli.
import type { ArtName } from "@/lib/art/art";

export interface ProgramDay { title: string; task: string; talk: string }
export interface Program { key: string; title: string; art: ArtName; desc: string; days: ProgramDay[] }

export const PROGRAMS: Program[] = [
  {
    key: "yeniden", title: "Yeniden Tanışma", art: "goz", desc: "Yıllardır bildiğini sandığın kişiye taze gözle bak",
    days: [
      { title: "İlk izlenim", task: "Birbirinizi ilk gördüğünüz anı ayrı ayrı üç cümleyle yazın, sonra yüksek sesle okuyun.", talk: "O gün benim hakkımda yanlış tahmin ettiğin şey neydi?" },
      { title: "Bilmediğim bir gün", task: "Tanışmadan önceki hayatınızdan sıradan bir günü baştan sona anlatın. Dinleyen yalnızca soru sorsun.", talk: "O günkü hâlin beni görse ne derdi?" },
      { title: "Değişen zevkler", task: "Son iki yılda sevmeye başladığınız ve artık sevmediğiniz üçer şeyi söyleyin.", talk: "Senin hakkında hâlâ eski bilgiyle davrandığım bir konu var mı?" },
      { title: "Bugünün haritası", task: "Bugünlerde aklınızı en çok meşgul eden üç şeyi sırayla anlatın. Çözüm önermek yok.", talk: "Bunların hangisinde yanında olduğumu hissetmek istersin?" },
      { title: "Küçük hayal", task: "Bir yıl içinde yapmak istediğiniz küçük bir şeyi birbirinize gösterin: bir resim, bir yer ya da bir tarif olabilir.", talk: "Bunun için bu ay atabileceğimiz ilk adım ne?" },
      { title: "Rol değişimi", task: "Akşamın planını genelde kim yapıyorsa bugün diğeri yapsın.", talk: "Planı bırakmak ya da almak nasıl hissettirdi?" },
      { title: "Yeni ilk buluşma", task: "Daha önce gitmediğiniz bir yerde, ilk kez tanışıyormuş gibi buluşun.", talk: "Bu hafta senin hakkında öğrendiğim en güzel şey hangisiydi?" },
    ],
  },
  {
    key: "dinleme", title: "Daha İyi Dinleme", art: "konusma", desc: "Beş günde daha az yanlış anlaşma",
    days: [
      { title: "On dakika sessizlik", task: "Biriniz beş dakika konuşsun, diğeri hiç bölmeden dinlesin. Sonra yer değiştirin.", talk: "Bölünmeden konuşmak sana ne hissettirdi?" },
      { title: "Doğru anladım mı?", task: "Bugün bir konuşmada karşılık vermeden önce duyduğunuzu kendi cümlenizle tekrar edin.", talk: "Bugün seni en doğru anladığım an hangisiydi?" },
      { title: "Ben diliyle", task: "Sizi rahatsız eden küçük bir şeyi \"sen hep\" demeden, \"ben böyle hissediyorum\" diye anlatın.", talk: "Benden duyması en kolay ve en zor cümle hangisi?" },
      { title: "Mola işareti", task: "Tartışma ısındığında kullanacağınız ortak bir mola işareti ve geri dönme süresi belirleyin.", talk: "Moladan sonra konuya nasıl dönmemi istersin?" },
      { title: "Açık kalan konu", task: "Yarım kalmış küçük bir konu seçin, bu haftaki dört yöntemle yirmi dakikada konuşun.", talk: "Bu yöntemlerden hangisini hep kullanalım?" },
    ],
  },
  {
    key: "tesekkur", title: "Teşekkür Haftası", art: "kalpler", desc: "Fark edilmeyen iyilikleri görünür kıl",
    days: [
      { title: "Görünmeyen iş", task: "Partnerinizin her gün yaptığı ama hiç konuşulmayan bir iş için ayrıntılı bir teşekkür edin.", talk: "Yaptığın hangi şeyin fark edilmesini isterdin?" },
      { title: "Yazılı not", task: "Bir kâğıda tek cümlelik bir teşekkür yazıp onun bulacağı bir yere bırakın.", talk: "Sana yazılmış en değerli not hangisiydi?" },
      { title: "Üçüncü kişiye anlat", task: "Bugün bir arkadaşınıza ya da ailenize partnerinizin iyi bir yanını anlatın.", talk: "Başkalarına beni nasıl anlatıyorsun?" },
      { title: "Yükü al", task: "Onun bugünkü işlerinden birini sormadan siz yapın.", talk: "Hangi işi ara sıra devralmam seni en çok rahatlatır?" },
      { title: "Eski iyilik", task: "Geçen yıllardan unutmadığınız bir iyiliği ona hatırlatın ve o gün ne hissettiğinizi söyleyin.", talk: "Senin unutmadığın hangisi?" },
      { title: "Kendine de", task: "İkiniz de ilişki için yaptığınız ve gurur duyduğunuz bir şeyi söyleyin.", talk: "Kendine teşekkür etmek neden zor ya da kolay?" },
      { title: "Teşekkür sofrası", task: "Basit bir sofra kurun. Her lokmada biriniz bir teşekkür söylesin, sırayla devam edin.", talk: "Bunu ayda bir yapsak hangi gün olsun?" },
    ],
  },
  {
    key: "uzak", title: "Uzaktan Yakın", art: "ucak", desc: "Ayrı şehirlerdeyken altı günlük plan",
    days: [
      { title: "Günün üç karesi", task: "Bugünden üç fotoğraf gönderin: gördüğün, yediğin, güldüğün.", talk: "Yanında olsaydım bu karelerden hangisinde olmak isterdim?" },
      { title: "Aynı anda aynı şey", task: "Aynı saatte aynı içeceği hazırlayıp görüntülü konuşurken için.", talk: "Uzaktayken en çok hangi sıradan anı özlüyorsun?" },
      { title: "Sesli mektup", task: "İki dakikalık bir ses kaydı gönderin. Haber değil, duygu anlatın.", talk: "Sesimde bugün ne duydun?" },
      { title: "Ortak film", task: "Aynı filmi aynı anda başlatın, yalnızca yazışarak izleyin.", talk: "Hangi sahnede bana bakardın?" },
      { title: "Buluşma listesi", task: "Bir sonraki buluşma için beş küçük şey yazın ve buluşma gününü Takvim'e ekleyin.", talk: "İlk on dakikada ne yapalım?" },
      { title: "Güven konuşması", task: "Uzaktayken size iyi gelen ve sizi huzursuz eden birer alışkanlığı söyleyin.", talk: "Hangi küçük haber verme alışkanlığı seni rahatlatır?" },
    ],
  },
  {
    key: "para", title: "Para Konuşmaları", art: "para", desc: "Beş günde sakin ve açık bir ortak düzen",
    days: [
      { title: "Çocukluktan gelen", task: "Evinizde para nasıl konuşulurdu? İkişer örnek anlatın.", talk: "Bu alışkanlıklardan hangisini taşıyoruz?" },
      { title: "Bir haftalık fotoğraf", task: "Bu haftanın ortak harcamalarını Harcamalar bölümüne birlikte girin.", talk: "Hangi harcama ikimizi de mutlu etti?" },
      { title: "Rahat sınır", task: "Birbirinize danışmadan harcayabileceğiniz bir tutarda anlaşın.", talk: "Danışmak sana güven mi, baskı mı hissettiriyor?" },
      { title: "Ortak hedef", task: "Tek bir ortak hedef ve aylık küçük bir tutar belirleyin.", talk: "Bu hedefe ulaşınca nasıl kutlarız?" },
      { title: "Aylık randevu", task: "Takvime ayda bir, yirmi dakikalık para konuşması ekleyin.", talk: "O konuşmayı keyifli yapacak şey ne olurdu?" },
    ],
  },
];
