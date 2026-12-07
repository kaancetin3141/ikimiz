// "İkimiz" çift görevleri (challenge) içerik bankası.
// Kategorilere ayrılmış görevler; her partner ayrı ayrı "yaptım" işaretler,
// ikiniz de yapınca görev altın rengiyle tamamlanır.

export interface ChallengeItem {
  key: string;
  title: string;
  desc: string;
  category: "romantik" | "eglence" | "ev" | "disarida" | "yaratik";
}

export const CHALLENGE_CATEGORIES: {
  key: ChallengeItem["category"];
  label: string;
  hint: string;
}[] = [
  { key: "romantik", label: "Romantik", hint: "Kalbi ısıtan küçük jestler" },
  { key: "eglence", label: "Eğlence", hint: "Kahkaha garantili ikililer" },
  { key: "ev", label: "Evde", hint: "Mum ışığında kapı arkası aktiviteler" },
  { key: "disarida", label: "Dışarıda", hint: "Sokaklara karışın" },
  { key: "yaratik", label: "Yaratıcı", hint: "İkinizin ortak imzası" },
];

export const CHALLENGES: ChallengeItem[] = [
  // ---------- Romantik ----------
  { key: "ch-mektup", title: "Elle yazılmış mektup", desc: "Biri diğeri için kısa bir mektup yazın ve hediye edin.", category: "romantik" },
  { key: "ch-playlist", title: "Ortak aşk playlist'i", desc: "İkinizin şarkılarından 10 parçalık bir liste oluşturun.", category: "romantik" },
  { key: "ch-iltifat", title: "7 gün iltifat", desc: "Bir hafta boyunca her gün birbirinize yeni bir iltifat edin.", category: "romantik" },
  { key: "ch-jenerik", title: "İlk tanışma hikayesini anlatın", desc: "İkiniz de başkasına anlatır gibi ilk tanışmanızı anlatın.", category: "romantik" },
  { key: "ch-gece-yildiz", title: "Yıldız izleme", desc: "Bulutsuz bir gece dışarı çıkıp gökyüzünü izleyin.", category: "romantik" },
  { key: "ch-mum-aksam", title: "Mum ışığı akşamı", desc: "Telefonları kapalı, mum ışığında bir yemek yiyin.", category: "romantik" },
  // ---------- Eğlence ----------
  { key: "ch-oyun-gecesi", title: "Masa oyunu gecesi", desc: "Bir masa veya kart oyunu seçin ve oynayın.", category: "eglence" },
  { key: "ch-karaoke", title: "Ev karaoke'si", desc: "Bir şarkı seçip başrolde söyleyin, seyirci: sevgili.", category: "eglence" },
  { key: "ch-90lar", title: "90'lar / 2000ler maratonu", desc: "Çocukluk dizilerinizden bir bölüm izleyin.", category: "eglence" },
  { key: "ch-sokak-yemek", title: "Sokak yemeği turu", desc: "Şehrinizdeki üç farklı sokak lezzetini deneyin.", category: "eglence" },
  { key: "ch-buzdolabi-tur", title: "Buzdolabı challenged", desc: "İkiniz de 5 malzeme seçin; birlikte bir yemek icat edin.", category: "eglence" },
  { key: "ch-sessiz-egitim", title: "Sessiz sinema challenged", desc: "Kelimesiz bir film sahnesini canlandırın, tahmin ettirin.", category: "eglence" },
  // ---------- Evde ----------
  { key: "ch-sarap-kahve", title: "Evde kafein tadımı", desc: "Farklı çay / kahve çeşitlerini yan yana tadın.", category: "ev" },
  { key: "ch-piknik-ev", title: "Yer pikniği", desc: "Salona örtü serip piknik yapın, ısmarlama değil ev yapımı.", category: "ev" },
  { key: "ch-dizi-maraton", title: "Bir gün dizi maratonu", desc: "En sevdiğiniz dizinin bir sezonunu bitirin.", category: "ev" },
  { key: "ch-tarif", title: "Sıfırdan yeni tarif", desc: "Hiç yapmadığınız bir yemeği birlikte pişirin.", category: "ev" },
  { key: "ch-alfabe-film", title: "Alfabe film gecesi", desc: "İkinizin adının harfleriyle başlayan filmleri izleyin.", category: "ev" },
  { key: "ch-temizlik-dans", title: "Temizlik dansı", desc: "Müzik açın, evi dans ederek toplayın.", category: "ev" },
  // ---------- Dışarıda ----------
  { key: "ch-gunbatimi", title: "Gün batımı avı", desc: "Şehirde en iyi gün batımı noktasını bulun.", category: "disarida" },
  { key: "ch-yeni-mekan", title: "Yeni mekan keşfi", desc: "İkinizin de hiç gitmediği bir kafeye gidin.", category: "disarida" },
  { key: "ch-bisiklet", title: "Bisiklet turu", desc: "Bir park veya sahilde bisiklet sürün.", category: "disarida" },
  { key: "ch-gezinti", title: "Amaçsız yürüyüş", desc: "Haritaya bakmadan 1 saat amaçsız gezinin.", category: "disarida" },
  { key: "ch-rol-yapma", title: "Turist modu", desc: "Kendi şehrinizde turist gibi davranıp fotoğraf çekinin.", category: "disarida" },
  { key: "ch-market-piknik", title: "Market pikniği", desc: "Marketten seçtiklerinizle parkta piknik yapın.", category: "disarida" },
  // ---------- Yaratıcı ----------
  { key: "ch-cizim", title: "Karşılıklı portre çizimi", desc: "Biri diğerini çizsin; güzel veya çirkin olması önemli değil.", category: "yaratik" },
  { key: "ch-anı-kutusu", title: "Anı kutusu", desc: "Küçük anıları bir kutuda toplayın, notlar ekleyin.", category: "yaratik" },
  { key: "ch-kapak", title: "Ortak şarkı kapağı", desc: "Sevdiğiniz şarkıyı birlikte söyleyip kaydedin.", category: "yaratik" },
  { key: "ch-albüm", title: "İki kişilik albüm", desc: "En sevdiğiniz 10 fotoğrafı seçip albüm yapın.", category: "yaratik" },
  { key: "ch-kelime-oyunu", title: "İkimize özel kelime", desc: "Sadece ikinizin anladığı bir şaka kelime yaratın.", category: "yaratik" },
  { key: "ch-vizyon", title: "Ortak vizyon panosu", desc: "Hayallerinizin kolajını yapın: duvar, kutu veya dijital.", category: "yaratik" },
  { key: "ch-ziyaret", title: "Müze / sergi ziyareti", desc: "Küçük bir müze veya sergiye gidin, favori eseri seçin.", category: "yaratik" },
  { key: "ch-tiyatro", title: "Ev tiyatrosu", desc: "İkiniz bir sahne yazın ve oynayın, seyirci: mobil kamera.", category: "yaratik" },
];
