"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type {
  CalendarEventData,
  ChallengeDoneInfo,
  ChatMessageData,
  CoupleData,
  CounterData,
  DailyData,
  DayItem,
  DoneDateInfo,
  ExpenseData,
  LocationData,
  MeetingData,
  MemoryItem,
  MoodData,
  NoteItem,
  QuizData,
  TodoItem,
  ViewKey,
  WishItemData,
} from "@/lib/app-types";

interface BootstrapResponse {
  user: { id: string; name: string; email: string };
  couple: (CoupleData & { partner?: CoupleData["partner"] }) | null;
}

interface IkimizState {
  view: ViewKey;
  bootstrapped: boolean;
  me: { id: string; name: string; email: string } | null;
  couple: CoupleData | null;
  todos: TodoItem[] | null;
  days: DayItem[] | null;
  favorites: string[] | null;
  doneDates: DoneDateInfo[] | null;
  quizzes: QuizData[] | null;
  daily: DailyData | null;
  moods: MoodData | null;
  notes: NoteItem[] | null;
  challengeDones: ChallengeDoneInfo[] | null;
  wishes: WishItemData[] | null;
  memories: MemoryItem[] | null;
  chatMessages: ChatMessageData[] | null;
  location: LocationData | null;
  counters: CounterData | null;
  meeting: MeetingData | null;
  events: CalendarEventData[] | null;
  expenses: ExpenseData[] | null;

  setView: (view: ViewKey) => void;
  reset: () => void;
  bootstrap: () => Promise<void>;
  refreshCouple: () => Promise<CoupleData | null>;
  refreshTodos: () => Promise<void>;
  refreshDays: () => Promise<void>;
  refreshDates: () => Promise<void>;
  refreshQuizzes: () => Promise<void>;
  refreshDaily: () => Promise<void>;
  refreshMoods: () => Promise<void>;
  refreshNotes: () => Promise<void>;
  refreshChallenges: () => Promise<void>;
  refreshWishes: () => Promise<void>;
  refreshMemories: () => Promise<void>;
  refreshChat: () => Promise<void>;
  refreshLocation: () => Promise<void>;
  refreshCounters: () => Promise<void>;
  refreshMeeting: () => Promise<void>;
  refreshEvents: () => Promise<void>;
  refreshExpenses: () => Promise<void>;
  partnerName: () => string;
}

export const useIkimizStore = create<IkimizState>((set, get) => ({
  view: "dashboard",
  bootstrapped: false,
  me: null,
  couple: null,
  todos: null,
  days: null,
  favorites: null,
  doneDates: null,
  quizzes: null,
  daily: null,
  moods: null,
  notes: null,
  challengeDones: null,
  wishes: null,
  memories: null,
  chatMessages: null,
  location: null,
  counters: null,
  meeting: null,
  events: null,
  expenses: null,

  setView: (view) => set({ view }),

  reset: () =>
    set({
      view: "dashboard",
      bootstrapped: false,
      me: null,
      couple: null,
      todos: null,
      days: null,
      favorites: null,
      doneDates: null,
      quizzes: null,
      daily: null,
      moods: null,
      notes: null,
      challengeDones: null,
      wishes: null,
      memories: null,
      chatMessages: null,
      location: null,
      counters: null,
      meeting: null,
      events: null,
      expenses: null,
    }),

  bootstrap: async () => {
    try {
      const data = await api<BootstrapResponse>("/api/couple");
      set({
        me: data.user,
        couple: data.couple,
        bootstrapped: true,
      });
    } catch {
      // 401 vb. — oturum yok; useSession akışı halleder
      set({ bootstrapped: true, me: null, couple: null });
    }
  },

  refreshCouple: async () => {
    try {
      const data = await api<BootstrapResponse>("/api/couple");
      set({ me: data.user, couple: data.couple });
      return data.couple;
    } catch {
      return null;
    }
  },

  refreshTodos: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ todos: TodoItem[] }>("/api/todos");
      set({ todos: data.todos });
    } catch {
      // sessizce geç
    }
  },

  refreshDays: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ days: DayItem[] }>("/api/days");
      set({ days: data.days });
    } catch {
      // sessizce geç
    }
  },

  refreshDates: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ favorites: string[]; done: DoneDateInfo[] }>("/api/dates");
      set({ favorites: data.favorites, doneDates: data.done });
    } catch {
      // sessizce geç
    }
  },

  refreshQuizzes: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ quizzes: QuizData[] }>("/api/quiz");
      set({ quizzes: data.quizzes });
    } catch {
      // sessizce geç
    }
  },

  refreshDaily: async () => {
    if (!get().couple) return;
    try {
      const data = await api<DailyData>("/api/daily");
      set({ daily: data });
    } catch {
      // sessizce geç
    }
  },

  refreshMoods: async () => {
    if (!get().couple) return;
    try {
      const data = await api<MoodData>("/api/mood");
      set({ moods: data });
    } catch {
      // sessizce geç
    }
  },

  refreshNotes: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ notes: NoteItem[] }>("/api/notes");
      set({ notes: data.notes });
    } catch {
      // sessizce geç
    }
  },

  refreshChallenges: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ done: ChallengeDoneInfo[] }>("/api/challenges");
      set({ challengeDones: data.done });
    } catch {
      // sessizce geç
    }
  },

  refreshWishes: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ items: WishItemData[] }>("/api/wishes");
      set({ wishes: data.items });
    } catch {
      // sessizce geç
    }
  },

  refreshMemories: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ memories: MemoryItem[] }>("/api/memories");
      set({ memories: data.memories });
    } catch {
      // sessizce geç
    }
  },

  refreshChat: async () => {
    if (!get().couple) return;
    try {
      // Tam liste çek: silinen mesajların da kaybolması için artımlı değil.
      // Sohbet yükü küçüktür (son 100 mesaj), 4 sn'de bir çekim sorunsuz.
      const data = await api<{ messages: ChatMessageData[] }>("/api/chat");
      set({ chatMessages: data.messages });
    } catch {
      // sessizce geç
    }
  },

  refreshLocation: async () => {
    if (!get().couple) return;
    try {
      const data = await api<LocationData>("/api/location");
      set({ location: data });
    } catch {
      // sessizce geç
    }
  },

  refreshCounters: async () => {
    if (!get().couple) return;
    try {
      const data = await api<CounterData>("/api/counters");
      set({ counters: data });
    } catch {
      // sessizce geç
    }
  },

  refreshMeeting: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ meeting: MeetingData | null }>("/api/meeting");
      set({ meeting: data.meeting });
    } catch {
      // sessizce geç
    }
  },

  refreshEvents: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ events: CalendarEventData[] }>("/api/calendar");
      set({ events: data.events });
    } catch {
      // sessizce geç
    }
  },

  refreshExpenses: async () => {
    if (!get().couple) return;
    try {
      const data = await api<{ expenses: ExpenseData[] }>("/api/expenses");
      set({ expenses: data.expenses });
    } catch {
      // sessizce geç
    }
  },

  partnerName: () => {
    const c = get().couple;
    return c?.partner?.name ?? "Partnerin";
  },
}));
