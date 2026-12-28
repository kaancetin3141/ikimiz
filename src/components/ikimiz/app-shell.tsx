"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CalendarHeart,
  Compass,
  Gamepad2,
  Gift,
  Home,
  LayoutTemplate,
  ListTodo,
  LogOut,
  MapPin,
  Menu,
  MessagesSquare,
  MoreHorizontal,
  Sparkles,
  Sun,
  Target,
  User as UserIcon,
  Wallet,
  BookHeart,
  MailOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandMark } from "@/components/ikimiz/heart-logo";
import { ThemeToggle } from "@/components/ikimiz/theme-toggle";
import { LiveTracker } from "@/components/ikimiz/live-tracker";
import { leaveApp } from "@/lib/sign-out";
import { syncPush } from "@/lib/push-client";
import { useIkimizStore } from "@/lib/store";
import type { ViewKey } from "@/lib/app-types";
import { DashboardView } from "@/components/ikimiz/views/dashboard";
import { DailyView } from "@/components/ikimiz/views/daily-view";
import { TodosView } from "@/components/ikimiz/views/todos-view";
import { DaysView } from "@/components/ikimiz/views/days-view";
import { CalendarView } from "@/components/ikimiz/views/calendar-view";
import { ExpensesView } from "@/components/ikimiz/views/expenses-view";
import { DatesView } from "@/components/ikimiz/views/dates-view";
import { LocationView } from "@/components/ikimiz/views/location-view";
import { ScratchView } from "@/components/ikimiz/views/scratch-view";
import { GamesView } from "@/components/ikimiz/views/games-view";
import { DiscoverView } from "@/components/ikimiz/views/discover-view";
import { ChatView } from "@/components/ikimiz/views/chat-view";
import { NotesView } from "@/components/ikimiz/views/notes-view";
import { ChallengeView } from "@/components/ikimiz/views/challenge-view";
import { WishesView } from "@/components/ikimiz/views/wishes-view";
import { MemoriesView } from "@/components/ikimiz/views/memories-view";
import { TemplatesView } from "@/components/ikimiz/views/templates-view";
import { ProfileView } from "@/components/ikimiz/views/profile-view";

const NAV_ITEMS: { key: ViewKey; label: string; icon: React.ElementType }[] = [
  { key: "dashboard", label: "Ana Sayfa", icon: Home },
  { key: "daily", label: "Günlük", icon: Sun },
  { key: "todos", label: "Yapılacaklar", icon: ListTodo },
  { key: "days", label: "Önemli Günler", icon: CalendarHeart },
  { key: "calendar", label: "Takvim", icon: CalendarDays },
  { key: "expenses", label: "Harcamalar", icon: Wallet },
  { key: "dates", label: "Date Önerileri", icon: Sparkles },
  { key: "location", label: "Neredesin?", icon: MapPin },
  { key: "scratch", label: "Kazı Kazı", icon: Gift },
  { key: "games", label: "Oyunlar", icon: Gamepad2 },
  { key: "discover", label: "Keşfet", icon: Compass },
  { key: "chat", label: "Sohbet", icon: MessagesSquare },
  { key: "notes", label: "Sevgi Notları", icon: MailOpen },
  { key: "challenge", label: "Çift Görevleri", icon: Target },
  { key: "wishes", label: "Hediye Listesi", icon: Gift },
  { key: "memories", label: "Anı Defteri", icon: BookHeart },
  { key: "templates", label: "Şablonlar", icon: LayoutTemplate },
  { key: "profile", label: "Profil", icon: UserIcon },
];

const VIEW_COMPONENTS: Record<ViewKey, React.ComponentType> = {
  dashboard: DashboardView,
  daily: DailyView,
  todos: TodosView,
  days: DaysView,
  calendar: CalendarView,
  expenses: ExpensesView,
  dates: DatesView,
  location: LocationView,
  scratch: ScratchView,
  games: GamesView,
  discover: DiscoverView,
  chat: ChatView,
  notes: NotesView,
  challenge: ChallengeView,
  wishes: WishesView,
  memories: MemoriesView,
  templates: TemplatesView,
  profile: ProfileView,
};

function usePendingQuizCount() {
  const { quizzes, me } = useIkimizStore();
  if (!quizzes || !me) return 0;
  return quizzes.filter((q) => q.status === "bekliyor" && q.creatorId !== me.id).length;
}

function NavButton({
  item,
  active,
  badge,
  onClick,
}: {
  item: (typeof NAV_ITEMS)[number];
  active: boolean;
  badge?: number;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-4.5 w-4.5 shrink-0" />
      <span className="truncate">{item.label}</span>
      {badge ? (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold text-white">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

export function AppShell() {
  const {
    view,
    setView,
    me,
    couple,
    refreshCouple,
    refreshTodos,
    refreshDays,
    refreshDates,
    refreshQuizzes,
    refreshDaily,
    refreshMoods,
    refreshNotes,
    refreshChallenges,
    refreshWishes,
    refreshMemories,
    refreshChat,
    refreshLocation,
    refreshCounters,
    refreshMeeting,
    refreshEvents,
    refreshExpenses,
  } = useIkimizStore();
  const pendingQuiz = usePendingQuizCount();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    refreshTodos();
    refreshDays();
    refreshDates();
    refreshQuizzes();
    refreshDaily();
    refreshMoods();
    refreshNotes();
    refreshChallenges();
    refreshWishes();
    refreshMemories();
    refreshChat();
    refreshLocation();
    refreshCounters();
    refreshMeeting();
    refreshEvents();
    refreshExpenses();
  }, [
    refreshTodos,
    refreshDays,
    refreshDates,
    refreshQuizzes,
    refreshDaily,
    refreshMoods,
    refreshNotes,
    refreshChallenges,
    refreshWishes,
    refreshMemories,
    refreshChat,
    refreshLocation,
    refreshCounters,
    refreshMeeting,
    refreshEvents,
    refreshExpenses,
  ]);

  // İki partner de farklı cihazlardayken verilerin güncel kalması için:
  // sekme görünür olduğunda ve 20 saniyede bir hafif senkronizasyon
  useEffect(() => {
    const refreshAll = () => {
      refreshCouple();
      refreshTodos();
      refreshDays();
      refreshDates();
      refreshQuizzes();
      refreshDaily();
      refreshMoods();
      refreshNotes();
      refreshChallenges();
      refreshWishes();
      refreshMemories();
      refreshChat();
      refreshLocation();
      refreshCounters();
      refreshMeeting();
      refreshEvents();
      refreshExpenses();
    };
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") refreshAll();
    }, 20000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshAll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [
    refreshCouple,
    refreshTodos,
    refreshDays,
    refreshDates,
    refreshQuizzes,
    refreshDaily,
    refreshMoods,
    refreshNotes,
    refreshChallenges,
    refreshWishes,
    refreshMemories,
    refreshChat,
    refreshLocation,
    refreshCounters,
    refreshMeeting,
    refreshEvents,
    refreshExpenses,
  ]);

  // Bildirime dokununca ilgili bölüm açılır
  useEffect(() => {
    const open = (key: unknown) => {
      if (typeof key === "string" && Object.hasOwn(VIEW_COMPONENTS, key)) setView(key as ViewKey);
    };
    const params = new URLSearchParams(window.location.search);
    if (params.has("view")) {
      open(params.get("view"));
      window.history.replaceState(null, "", window.location.pathname);
    }
    void syncPush().catch(() => {});

    const sw = navigator.serviceWorker;
    const onMessage = (e: MessageEvent) => open(e.data?.view);
    sw?.addEventListener("message", onMessage);
    return () => sw?.removeEventListener("message", onMessage);
  }, [setView]);

  const View = VIEW_COMPONENTS[view];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Masaüstü kenar çubuğu */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r bg-sidebar p-4">
        <BrandMark className="px-2 py-3" />

        <nav className="mt-4 flex-1 space-y-1" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => (
            <NavButton
              key={item.key}
              item={item}
              active={view === item.key}
              badge={item.key === "games" ? pendingQuiz : undefined}
              onClick={() => setView(item.key)}
            />
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                {me?.name?.charAt(0).toLocaleUpperCase("tr-TR") ?? "?"}
              </div>
              <span className="text-sm font-medium truncate">{me?.name}</span>
            </div>
            <ThemeToggle />
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={() => void leaveApp()}
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </Button>
          <p className="text-[11px] text-muted-foreground px-1">
            İkimiz v2.0 — {couple?.partner ? `sen ve ${couple.partner.name}` : "sen ve ..."}
          </p>
        </div>
      </aside>

      {/* Mobil üst başlık */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="sticky top-0 z-40">
          <header className="lg:hidden flex items-center justify-between border-b bg-background/80 backdrop-blur px-4 py-3 pt-safe">
            <BrandMark className="scale-90 origin-left" />
            <ThemeToggle />
          </header>
          {/* Canlı konum açıkken uyarı, sayfa kaysa da ekranda kalır */}
          <LiveTracker />
        </div>

        <main className="flex-1 w-full pb-32 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-6"
            >
              <View />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobil alt sekme çubuğu */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur pb-safe"
        aria-label="Alt menü"
      >
        <div className="grid grid-cols-5 h-16">
          {(
            [
              { key: "dashboard", label: "Ana Sayfa", icon: Home },
              { key: "todos", label: "Listeler", icon: ListTodo },
              { key: "scratch", label: "Kazı Kazı", icon: Gift, center: true },
              { key: "games", label: "Oyunlar", icon: Gamepad2, badge: pendingQuiz },
            ] as { key: ViewKey; label: string; icon: React.ElementType; center?: boolean; badge?: number }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            if (item.center) {
              return (
                <button
                  key={item.key}
                  onClick={() => setView(item.key)}
                  className="relative flex flex-col items-center justify-center"
                  aria-label={item.label}
                >
                  <span
                    className={`-translate-y-3 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground shadow-primary/30"
                        : "bg-gradient-to-br from-rose-400 to-rose-600 text-white shadow-rose-500/30"
                    }`}
                  >
                    <Icon className="h-5.5 w-5.5" />
                  </span>
                  <span className="absolute bottom-1.5 text-[10px] font-medium text-muted-foreground">
                    {item.label}
                  </span>
                </button>
              );
            }
            return (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={`relative flex flex-col items-center justify-center gap-1 ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
                {item.badge ? (
                  <span className="absolute top-1.5 right-1/2 translate-x-5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white ring-2 ring-background">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          {/* Daha fazla menüsü */}
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetTrigger asChild>
              <button
                className={`flex flex-col items-center justify-center gap-1 ${
                  ["discover", "daily", "days", "calendar", "expenses", "dates", "location", "chat", "notes", "challenge", "wishes", "memories", "templates", "profile"].includes(view)
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
                aria-label="Daha fazla"
              >
                <MoreHorizontal className="h-5 w-5" />
                <span className="text-[10px] font-medium">Daha</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="pb-safe max-h-[85dvh] overflow-y-auto">
              <SheetHeader className="pb-2">
                <SheetTitle className="flex items-center gap-2 text-left">
                  <Menu className="h-4 w-4" />
                  Diğer Bölümler
                </SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-2 gap-3 pb-4">
                {NAV_ITEMS.filter((i) =>
                  [
                    "daily",
                    "days",
                    "calendar",
                    "expenses",
                    "dates",
                    "discover",
                    "location",
                    "chat",
                    "notes",
                    "challenge",
                    "wishes",
                    "memories",
                    "templates",
                    "profile",
                  ].includes(i.key)
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setView(item.key);
                        setMoreOpen(false);
                      }}
                      className="flex items-center gap-3 rounded-xl border p-4 text-sm font-medium hover:bg-muted transition-colors"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </div>
  );
}
