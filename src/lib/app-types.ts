// İstemci tarafı paylaşılan tipler (API JSON cevapları)

export interface MemberInfo {
  id: string;
  name: string;
}

export interface CoupleData {
  id: string;
  inviteCode: string;
  startDate: string | null;
  members: MemberInfo[];
  partner: MemberInfo | null;
  stats?: {
    totalTodos: number;
    doneTodos: number;
    favoriteCount: number;
    doneDateCount: number;
    quizCount: number;
  };
}

export interface TodoItem {
  id: string;
  title: string;
  note: string | null;
  list: string; // "yapilacak" | "hayal"
  assignedToId: string | null;
  isDone: boolean;
  doneById: string | null;
  doneAt: string | null;
  createdAt: string;
}

export interface DayItem {
  id: string;
  title: string;
  date: string;
  icon: string;
  note: string | null;
  repeats: boolean;
}

export interface DoneDateInfo {
  ideaId: string;
  doneAt: string;
  note: string | null;
}

export interface QuizQuestionData {
  id: string;
  question: string;
  creatorAnswer: string | null;
  guesserAnswer: string | null;
  isCorrect: boolean | null;
}

export interface QuizData {
  id: string;
  creatorId: string;
  status: string; // "bekliyor" | "tamamlandi"
  score: number | null;
  questionCount: number;
  createdAt: string;
  questions: QuizQuestionData[];
}

// ---------- Günlük soru ----------

export interface DailyHistoryItem {
  dayKey: string;
  question: string;
  myAnswer: string | null;
  partnerAnswer: string | null;
}

export interface DailyData {
  dayKey: string;
  question: string;
  myAnswer: string | null;
  partnerAnswer: string | null; // yalnızca ikiniz de cevapladıysa dolu
  bothDone: boolean;
  myStreak: number;
  partnerStreak: number;
  bestStreak: number;
  history: DailyHistoryItem[];
}

// ---------- Ruh hali ----------

export interface MoodTodayItem {
  userId: string;
  mood: string;
  note: string | null;
}

export interface MoodHistoryItem {
  dayKey: string;
  me: string | null;
  partner: string | null;
}

export interface MoodData {
  today: MoodTodayItem[]; // ikinizin bugünkü kaydı (sadece kaydı olanlar)
  history: MoodHistoryItem[]; // son 7 gün, bugün dahil
}

// ---------- Sevgi notları ----------

export interface NoteItem {
  id: string;
  fromId: string;
  text: string;
  isRead: boolean;
  createdAt: string;
}

// ---------- Çift görevleri ----------

export interface ChallengeDoneInfo {
  challengeKey: string;
  doneById: string;
  doneAt: string;
}

// ---------- Hediye listesi ----------

export interface WishItemData {
  id: string;
  ownerId: string;
  title: string;
  note: string | null;
  // Gizlilik: partnerin gizlice "aldım" işaretlemesi sana görünmez
  isBought: boolean;
  boughtByMe: boolean;
  createdAt: string;
}

// ---------- Anı defteri ----------

export interface MemoryItem {
  id: string;
  title: string;
  happenedAt: string;
  note: string | null;
  // Kullanıcının yüklediği küçültülmüş fotoğraf (data URL); null ise ikon gösterilir
  image: string | null;
  icon: string;
  createdById: string;
  createdAt: string;
}

// ---------- Sohbet ----------

export interface ChatMessageData {
  id: string;
  fromId: string;
  // "text" | "heart" | "kiss" | "hug" | "emoji"
  kind: string;
  text: string | null;
  createdAt: string;
}

// ---------- Konum & durum ----------

export interface LocationShareData {
  userId: string;
  name: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  battery: number | null;
  status: string | null;
  note: string | null;
  updatedAt: string;
  // Konumun alındığı an (durum değişince updatedAt değişir, bu değişmez)
  fixAt: string | null;
  // Canlı paylaşım açık mı; hız yalnızca o zaman dolu gelir
  live: boolean;
  speedKmh: number | null;
}

export interface LocationData {
  mine: LocationShareData | null;
  partner: LocationShareData | null;
  // Kendi paylaşım ayarlarım
  settings: { liveDevice: string | null; shareLastSeen: boolean };
  // Partner "son görülme"yi açtıysa uygulamayı en son açtığı an
  partnerLastSeenAt: string | null;
}

// ---------- Sevgi sayaçları ----------

export interface CounterData {
  dayKey: string;
  items: { kind: string; count: number }[];
  totals: { kind: string; total: number }[];
}

// ---------- Buluşma planı ----------

export interface MeetingData {
  id: string;
  title: string;
  meetingAt: string;
  note: string | null;
}

// ---------- Ortak takvim & harcamalar ----------

export interface CalendarEventData {
  id: string;
  title: string;
  dayKey: string;
  time: string | null;
  note: string | null;
  weekly: boolean;
  createdById: string;
}

export interface ExpenseData {
  id: string;
  title: string;
  amount: number; // kuruş
  category: string;
  split: string;
  dayKey: string;
  paidById: string;
  otherId: string;
}

export type ViewKey =
  | "dashboard"
  | "daily"
  | "todos"
  | "days"
  | "calendar"
  | "expenses"
  | "dates"
  | "location"
  | "scratch"
  | "games"
  | "discover"
  | "chat"
  | "notes"
  | "challenge"
  | "wishes"
  | "memories"
  | "templates"
  | "profile";
