import type { ArtName } from "@/lib/art/art";
import type { QuestionDeck, ToleranceItem } from "@/lib/content/types";

// ---------- Imposter ----------
// Her kelimenin yanında imposter'a verilen belirsiz ipucu durur

export const IMPOSTER_PACKS: { id: string; title: string; words: [string, string][] }[] = [
  { id: "yemek", title: "Yemek", words: [["Lahmacun", "Hamur"], ["Mantı", "Yoğurt"], ["Baklava", "Şerbet"], ["Menemen", "Tava"], ["İskender", "Tereyağı"], ["Kumpir", "Patates"], ["Künefe", "Sıcak"], ["Midye dolma", "Sokak"], ["Sütlaç", "Kase"], ["Çiğ köfte", "Acı"], ["Simit", "Sabah"], ["Turşu", "Ekşi"], ["Dondurma", "Yaz"], ["Mercimek çorbası", "Limon"], ["Gözleme", "Sac"]] },
  { id: "mekan", title: "Mekan", words: [["Hamam", "Buhar"], ["Kuaför", "Ayna"], ["Havaalanı", "Bekleme"], ["Düğün salonu", "Kalabalık"], ["Kütüphane", "Sessizlik"], ["Sinema", "Karanlık"], ["Vapur", "Martı"], ["Spor salonu", "Ter"], ["Hastane", "Koridor"], ["Lunapark", "Işık"], ["Pazar yeri", "Bağırış"], ["Kamp alanı", "Ateş"], ["Müze", "Bilet"], ["Diş hekimi", "Koltuk"], ["Plaj", "Havlu"]] },
  { id: "esya", title: "Eşya", words: [["Çaydanlık", "Mutfak"], ["Uzaktan kumanda", "Kayıp"], ["Şemsiye", "Unutmak"], ["Yorgan", "Sıcak"], ["Süpürge", "Gürültü"], ["Saç kurutma makinesi", "Rüzgâr"], ["Gözlük", "Yüz"], ["Valiz", "Tekerlek"], ["Şarj aleti", "Kablo"], ["Çalar saat", "Nefret"], ["Tavla", "Zar"], ["Makas", "Keskin"], ["Halı", "Zemin"], ["Buzdolabı", "Gece"], ["Terlik", "Anne"]] },
  { id: "iliski", title: "İlişki", words: [["İlk buluşma", "Heyecan"], ["Kıskançlık", "Telefon"], ["Kaynana", "Aile"], ["Evlilik teklifi", "Diz"], ["Balayı", "Bavul"], ["Barışmak", "Çiçek"], ["Yıldönümü", "Takvim"], ["Eski sevgili", "Fotoğraf"], ["Flört", "Mesaj"], ["Ayrılık", "Şarkı"], ["Nişan", "Kurdele"], ["Sarılmak", "Kol"], ["Aynı evde yaşamak", "Bulaşık"], ["Küsmek", "Sessizlik"], ["Hediye", "Paket"]] },
  { id: "meslek", title: "Meslek", words: [["İtfaiyeci", "Merdiven"], ["Öğretmen", "Tahta"], ["Pilot", "Üniforma"], ["Aşçı", "Bıçak"], ["Dedektif", "İz"], ["Palyaço", "Boya"], ["Berber", "Makas"], ["Astronot", "Karanlık"], ["Garson", "Tepsi"], ["Veteriner", "Tüy"], ["Avukat", "Dosya"], ["Balıkçı", "Sabır"], ["Taksici", "Yol"], ["Hemşire", "Gece"], ["Müteahhit", "Beton"]] },
];
export const IMPOSTER_FOOTBALL: [string, string][] = [
  ["Lionel Messi", "Sol ayak"], ["Cristiano Ronaldo", "Kafa golü"], ["Hakan Şükür", "Uzun boylu"], ["Arda Güler", "Genç"], ["Hakan Çalhanoğlu", "Duran top"], ["Zinedine Zidane", "Teknik"], ["Ronaldinho", "Gülümseme"], ["Alex de Souza", "Asist"], ["Gheorghe Hagi", "Uzaktan şut"], ["Neymar", "Çalım"], ["Kylian Mbappe", "Hız"], ["Mohamed Salah", "Kanat"], ["Volkan Demirel", "Eldiven"], ["Fernando Muslera", "Eldiven"], ["Didier Drogba", "Güç"], ["David Beckham", "Orta"], ["Luka Modric", "Dış ayak"], ["Erling Haaland", "Gol"], ["Burak Yılmaz", "Santrfor"], ["Emre Belözoğlu", "Orta saha"], ["Diego Maradona", "Efsane"], ["Pele", "Efsane"], ["Zlatan Ibrahimovic", "Özgüven"], ["Karim Benzema", "Santrfor"],
];

// ---------- Yapar mısın? / Masum mu? ----------

const list = (prefix: string, texts: string[]): ToleranceItem[] => texts.map((text, i) => ({ id: `${prefix}-${i + 1}`, text }));

export const YAPAR_MISIN_ITEMS = list("ym", [
  "Partnerin istese saçını hiç denemediğin bir renge boyar mısın?",
  "Onunla başka bir şehre taşınır mısın?",
  "Telefonunu bir gün boyunca ona verir misin?",
  "Ailesiyle iki haftalık tatile çıkar mısın?",
  "Onun için en sevdiğin yemeği bir yıl bırakır mısın?",
  "Kalabalık bir yerde ona şarkı söyler misin?",
  "Onun adını dövme yaptırır mısın?",
  "Sevmediğin arkadaşıyla her hafta görüşmeye katlanır mısın?",
  "Onun hobisi için pazar sabahı altıda kalkar mısın?",
  "Ortak banka hesabı açar mısın?",
  "Birlikte paraşütle atlar mısın?",
  "Eski sevgilinle bütün bağlantını keser misin?",
  "Onun istediği filmi beşinci kez izler misin?",
  "Sosyal medyayı üç ay kapatır mısın?",
  "Son dilimi hep ona bırakır mısın?",
  "Onun için korktuğun bir hayvana dokunur musun?",
  "Düğünde ilk dansa hazırlanmak için kursa gider misin?",
  "Tartışmada haklıyken önce sen özür diler misin?",
  "Aynı kıyafeti giyip dışarı çıkar mısın?",
  "Onun hayali için kendi planını bir yıl erteler misin?",
  "Bir hafta boyunca bütün ev işini üstlenir misin?",
  "Onunla karaokede düet yapar mısın?",
  "Uzak mesafe ilişkisini iki yıl sürdürür müsün?",
  "Arkadaş buluşmasını onun kötü günü için iptal eder misin?",
]);

export const MASUM_ITEMS = list("ms", [
  "Karşı cinsten arkadaşıyla baş başa kahve içmek",
  "Gece yarısından sonra bir arkadaşıyla mesajlaşmak",
  "Arkadaşına “canım” demek",
  "Eski sevgilisinin doğum gününü kutlamak",
  "Arkadaşının her fotoğrafını beğenmek",
  "Bir arkadaşıyla baş başa sinemaya gitmek",
  "Arkadaşıyla konum paylaşmak",
  "Partnerinden önce arkadaşına dert anlatmak",
  "Arkadaşının evinde kalmak",
  "İş arkadaşıyla her gün öğle yemeği yemek",
  "Arkadaşına pahalı bir hediye almak",
  "Sohbeti silip “önemsizdi” demek",
  "Arkadaşıyla iki kişilik tatil planlamak",
  "Arkadaşının omzuna yaslanıp fotoğraf çekilmek",
  "Kanka dediği kişinin eskiden ondan hoşlandığını sonradan söylemek",
  "Arkadaşından gelen aramayı yanında açmamak",
  "Arkadaşını eve kadar bırakmak",
  "Bir arkadaşına sadece onun kullandığı bir lakap takmak",
]);

export const EXTRA_DECKS: QuestionDeck[] = [
  { id: "arkadaslik", title: "Arkadaşlık", art: "tokalasma", desc: "Dost masasında sorulacak sorular", questions: ["Benimle ilgili ilk izlenimin neydi?", "Hangi huyum seni en çok güldürüyor?", "Bir gün kaybolsam beni nerede ararsın?", "Birlikte yaşadığımız en saçma an hangisi?", "Bana söylemek isteyip söylemediğin bir şey var mı?", "Hangi konuda benden akıl almazsın?", "Aynı evde yaşasak ilk neye kavga ederdik?", "Benim yerime bir gün yaşasan ilk ne yapardın?", "Bende olup sende olmasını istediğin özellik ne?", "On yıl sonra bizi nerede görüyorsun?", "Beni üç kelimeyle bir yabancıya anlat.", "Bana ne zaman gerçekten kırıldın?", "Hangi sırrımı en iyi sakladın?", "Benim için yaptığın en büyük fedakârlık neydi?", "Bir filmde hangi karakter olurdum?", "Birlikte iş kursak ne satardık?", "En son ne zaman benimle gurur duydun?", "Hangi alışkanlığımı bırakmalıyım?", "Benimle hangi ülkeye giderdin?", "Arkadaşlığımız bir yemek olsa ne olurdu?"] },
  { id: "nisanli", title: "Nişanlılar", art: "yuzuk", desc: "Evlenmeden önce konuşulacaklar", questions: ["Düğünümüzde olmazsa olmaz tek şey ne?", "Parayı ortak mı ayrı mı tutalım?", "Ailelerimiz evimize ne sıklıkla gelsin?", "Çocuk istiyor muyuz, istiyorsak ne zaman?", "Ev işlerini nasıl bölüşelim?", "Bayramları kimin ailesinde geçirelim?", "Tartışınca ne kadar süre sonra konuşalım?", "Nerede yaşamak istiyorsun?", "Borç konusunda ne düşünüyorsun?", "Kariyerin için taşınmamız gerekse ne yaparız?", "Birbirimize ne kadar yalnız zaman tanıyalım?", "Hangi konuyu evlenmeden mutlaka netleştirmeliyiz?", "Senin ailende hangi alışkanlığı sürdürmek istersin?", "Hangi alışkanlığı asla devam ettirmek istemezsin?", "Evlilikte en çok neyden korkuyorsun?", "Beş yıl sonra bir pazar sabahımız nasıl olsun?", "Zor bir dönemde benden nasıl destek beklersin?", "Bir evcil hayvan alalım mı?", "Büyük bir alışverişe nasıl karar verelim?", "Bana en çok hangi konuda güveniyorsun?"] },
  { id: "sosyal-medya", title: "Sosyal Medya", art: "telefon", desc: "Beğeni, takip ve sınırlar", questions: ["Fotoğrafımızı paylaşmam seni nasıl hissettiriyor?", "Takipten çıkmamı istediğin biri var mı?", "Eski sevgilini hâlâ takip ediyor musun?", "Beğeni kıskançlık sebebi olur mu?", "Şifrelerimizi paylaşmalı mıyız?", "En son kimin profiline baktın?", "Gizli bir hesabın oldu mu?", "Hikâyene beni eklememen neyi anlatır?", "Tanımadığın birinden mesaj gelirse ne yaparsın?", "Tartışmamızdan sonra gönderme yapar mısın?", "Ekran süren kaç saat?", "Yemekte telefon yasağı koyalım mı?", "Hangi paylaşımım seni rahatsız etti?", "Silmemi istediğin bir fotoğraf var mı?", "İlişki durumumuzu herkese açıklamalı mıyız?", "Bir gün internetsiz kalsak ne yapardık?", "Mesajıma geç cevap vermem seni üzer mi?", "Görüldü atılınca aklına ilk ne gelir?"] },
  { id: "evlilik", title: "Evlilik", art: "ev", desc: "Evli çiftler için samimi sorular", questions: ["Evlendiğimiz günden aklında en net kalan an hangisi?", "Bugün yeniden teklif etsem ne derdin?", "Hangi konuda birlikte çok geliştik?", "Son zamanlarda seni en çok ne yordu?", "Birlikte en son ne zaman doya doya güldük?", "Benden daha sık duymak istediğin cümle ne?", "Evimizde neyi değiştirmek istersin?", "Bir günlüğüne ilk aylarımıza dönsek hangi güne dönerdin?", "Rutinimizde en sevdiğin küçük şey ne?", "Birlikte yarım bıraktığımız bir hayal var mı?", "Teşekkür etmediğim ama fark ettiğin bir şey oldu mu?", "Bu yıl ikimize ne iyi gelir?", "Bana nasıl hissettirdiğimi üç kelimeyle anlat.", "Hangi tartışmamızı komik hatırlıyorsun?", "Baş başa bir hafta sonu nereye gidelim?", "Evlilikle ilgili hangi klişe bizde doğru çıktı?", "Sana ne zaman en yakın hissediyorsun?", "Yaşlanınca nasıl bir çift olalım?"] },
  { id: "unlu", title: "Ünlü Sırları", art: "maske", desc: "Partnerinin bilmemesi gereken hayranlıklar", questions: ["Partnerine hiç söylemediğin ünlü hayranlığın kim?", "Hangi ünlüyle bir akşam yemeği için planlarını iptal edersin?", "Çocukken odanda kimin posteri vardı?", "Hangi ünlü sana mesaj atsa ekranı partnerinden saklarsın?", "Partnerine en çok benzettiğin ünlü kim?", "Hangi dizi karakterine âşık oldun?", "Partnerinin hangi ünlü hayranlığı seni kıskandırıyor?", "Hangi ünlüyle aynı asansörde kalmak isterdin?", "Bir konserde sahneye çağrılsan kimin konseri olsun?", "İzin listene üç isim yazsan kimler olurdu?", "Hangi ünlünün sesiyle uyanmak isterdin?", "Eskiden hayran olup şimdi utandığın kim?", "Hangi sporcunun maçını sırf onun için izledin?", "Bir ünlüyle evlenip ünsüz kalsan kimi seçerdin?"] },
];

// ---------- Vampir Köylü ----------

export type RoleKey = "vampir" | "doktor" | "gozcu" | "koylu";
export const ROLES: Record<RoleKey, { title: string; art: ArtName; desc: string }> = {
  vampir: { title: "Vampir", art: "vampir", desc: "Her gece bir kişiyi seç. Gündüz kendini belli etme." },
  doktor: { title: "Doktor", art: "steteskop", desc: "Her gece bir kişiyi koru. Kendini de seçebilirsin." },
  gozcu: { title: "Gözcü", art: "goz", desc: "Her gece bir kişinin vampir olup olmadığını öğren." },
  koylu: { title: "Köylü", art: "ev", desc: "Konuş, dinle, vampiri bul ve oyla." },
};
