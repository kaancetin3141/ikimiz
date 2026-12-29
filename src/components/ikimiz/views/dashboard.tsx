"use client";

import { Art } from "@/components/ikimiz/art/art";
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BookHeart,
  CalendarHeart,
  CheckCircle2,
  Crosshair,
  Flame,
  Gamepad2,
  Gift,
  Heart,
  ListTodo,
  MailOpen,
  MapPin,
  Quote,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIkimizStore } from "@/lib/store";
import { countdownLabel, daysSince, daysUntil, formatTR, nextOccurrence, upcomingMilestones } from "@/lib/dates";
import { LOVE_QUOTES } from "@/lib/content/date-ideas";
import { moodByKey } from "@/lib/content/daily";
import { statusByKey } from "@/lib/content/location";
import { formatDistanceKm, haversineKm } from "@/lib/geo";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export function DashboardView() {
  const { couple, me, todos, days, favorites, doneDates, quizzes, daily, moods, notes, challengeDones, memories, wishes, location, meeting, setView } = useIkimizStore();

  const togetherDays = couple?.startDate ? daysSince(couple.startDate) : null;

  const quote = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return LOVE_QUOTES[dayOfYear % LOVE_QUOTES.length];
  }, []);

  const nextDay = useMemo(() => {
    if (!days || days.length === 0) return null;
    const upcoming = days
      .map((d) => ({ day: d, next: nextOccurrence(d.date, d.repeats), diff: daysUntil(nextOccurrence(d.date, d.repeats)) }))
      .filter((x) => x.diff >= 0)
      .sort((a, b) => a.diff - b.diff);
    return upcoming[0] ?? null;
  }, [days]);

  const milestones = useMemo(() => {
    if (!couple?.startDate) return [];
    return upcomingMilestones(couple.startDate, 4);
  }, [couple?.startDate]);

  const doneTodos = todos?.filter((t) => t.isDone).length ?? 0;
  const totalTodos = todos?.length ?? 0;
  const myPendingQuiz = quizzes?.filter((q) => q.status === "bekliyor" && q.creatorId !== me?.id).length ?? 0;

  const unreadNotes = notes?.filter((n) => n.fromId !== me?.id && !n.isRead).length ?? 0;
  const partnerMood = moods?.today.find((m) => m.userId !== me?.id);
  const partnerMoodCfg = partnerMood ? moodByKey(partnerMood.mood) : undefined;
  const myMood = moods?.today.find((m) => m.userId === me?.id);
  const partnerName = couple?.partner?.name ?? "Partnerin";
  const totalChallenges = 32; // content/challenges.ts görev sayısı
  const doneChallenges = challengeDones?.filter((d) => !d.challengeKey.startsWith("pr-")).length ?? 0;

  const partnerLoc = location?.partner ?? null;
  const myLoc = location?.mine ?? null;
  const partnerStatus = partnerLoc?.status ? statusByKey(partnerLoc.status) : undefined;
  const distanceKm =
    myLoc?.lat != null && myLoc?.lng != null && partnerLoc?.lat != null && partnerLoc?.lng != null
      ? haversineKm(myLoc.lat, myLoc.lng, partnerLoc.lat, partnerLoc.lng)
      : null;

  const meetingCountdown = useMemo(() => {
    if (!meeting) return null;
    const diff = new Date(meeting.meetingAt).getTime() - Date.now();
    if (diff <= 0) return { done: true as const, text: "Buluşma günü geldi!" };
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (d >= 1) return { done: false as const, text: `${d} gün ${h} saat kaldı` };
    if (h >= 1) return { done: false as const, text: `${h} saat ${m} dk kaldı` };
    return { done: false as const, text: `${m} dk kaldı` };
  }, [meeting]);

  return (
    <div className="space-y-5">
      {/* Kahraman kartı: birlikte geçen günler */}
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
        <motion.div variants={item}>
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-rose-500 via-rose-600 to-rose-700 text-white">
            <div className="heart-pattern absolute inset-0 opacity-40" aria-hidden="true" />
            <CardContent className="relative p-6 sm:p-8">
              {togetherDays !== null ? (
                <>
                  <div className="flex items-center gap-2 text-rose-100 text-sm font-medium">
                    <Heart className="h-4 w-4" fill="currentColor" />
                    <span>
                      {couple?.partner
                        ? `${me?.name} ve ${couple.partner.name}`
                        : `${me?.name} ve ...`}
                    </span>
                  </div>
                  <div className="mt-3 flex items-end gap-3 flex-wrap">
                    <span className="font-display text-6xl sm:text-7xl font-bold leading-none tracking-tight">
                      {togetherDays.toLocaleString("tr-TR")}
                    </span>
                    <span className="text-rose-100 text-lg pb-1.5 font-medium">gündür birlikte</span>
                  </div>
                  <p className="mt-3 text-rose-100/90 text-sm">
                    {formatTR(couple!.startDate!)} tarihinde başladınız ve sayı her gün büyüyor.
                  </p>
                </>
              ) : (
                <div className="py-2">
                  <div className="flex items-center gap-2 text-rose-100 text-sm font-medium mb-3">
                    <Heart className="h-4 w-4" fill="currentColor" />
                    <span>İkinizin hikayesi</span>
                  </div>
                  <h2 className="font-display text-3xl font-bold">Başlangıç tarihinizi belirleyin</h2>
                  <p className="mt-2 text-rose-100/90 text-sm">
                    İlişkinizin başladığı günü girin; birlikte geçen her günü birlikte sayalım.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-4 bg-white text-rose-600 hover:bg-rose-50"
                    onClick={() => setView("profile")}
                  >
                    <CalendarHeart className="h-4 w-4" />
                    Tarihi Belirle
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sıradaki özel gün + kilometre taşları */}
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div variants={item}>
            <Card className="h-full border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <CalendarHeart className="h-4 w-4 text-primary" />
                  Yaklaşan özel gün
                </div>
                {nextDay ? (
                  <>
                    <p className="mt-3 font-semibold text-lg leading-tight">{nextDay.day.title}</p>
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-sm font-bold">
                        {countdownLabel(nextDay.diff)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTR(nextDay.next)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm text-muted-foreground">
                      Henüz özel gün eklemediniz. Yıldönümleri, doğum günleri ve daha fazlası için
                      listenizi oluşturun.
                    </p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => setView("days")}>
                      <CalendarHeart className="h-4 w-4" />
                      Gün Ekle
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <Star className="h-4 w-4 text-primary" />
                  Kilometre taşları
                </div>
                {milestones.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {milestones.slice(0, 3).map((m) => (
                      <li key={m.label} className="flex items-center justify-between text-sm">
                        <span className="font-medium">{m.label}</span>
                        <span className="text-muted-foreground text-xs">
                          {countdownLabel(m.days)} · {formatTR(m.date)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Başlangıç tarihi belirlenince kilometre taşlarınız burada görünecek.
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Günün ritüeli: günlük soru + ruh hali */}
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div variants={item}>
            <Card className="h-full border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <Sun className="h-4 w-4 text-primary" />
                  Günün sorusu
                </div>
                <p className="mt-3 font-display text-base font-semibold leading-snug line-clamp-2">
                  {daily?.question ?? "Günün sorusu hazırlanıyor..."}
                </p>
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  {daily && (
                    <Badge variant={daily.bothDone ? "default" : "secondary"} className="text-xs">
                      {daily.bothDone ? "İkiniz de cevapladı" : daily.myAnswer ? "Partnerin bekleniyor" : "Cevabını bekliyor"}
                    </Badge>
                  )}
                  {daily && daily.myStreak > 0 && (
                    <Badge variant="outline" className="text-xs">
                      <Flame className="h-3 w-3 mr-1" />
                      {daily.myStreak} gün seri
                    </Badge>
                  )}
                </div>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setView("daily")}>
                  {daily && !daily.myAnswer ? "Cevapla" : "Git"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <Heart className="h-4 w-4 text-primary" />
                  Ruh halleri
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-lg leading-none">{myMood ? <Art name={moodByKey(myMood.mood)?.art ?? "yuz-duz"} /> : "·"}</span>
                    <span className="text-muted-foreground">Sen:</span>
                    <span className="font-medium">{myMood ? moodByKey(myMood.mood)?.label ?? "—" : "Henüz seçmedin"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-lg leading-none">{partnerMoodCfg ? <Art name={partnerMoodCfg.art} /> : "·"}</span>
                    <span className="text-muted-foreground">{couple?.partner?.name ?? "Partnerin"}:</span>
                    <span className="font-medium">
                      {partnerMood ? partnerMoodCfg?.label ?? "—" : "Henüz paylaşmadı"}
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setView("daily")}>
                  {myMood ? "Güncelle" : "Seç"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Partnerin nerede + buluşma sayacı */}
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div variants={item}>
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <MapPin className="h-4 w-4 text-primary" />
                  {partnerName} ne yapıyor?
                </div>
                {partnerLoc ? (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-3xl leading-none" aria-hidden="true">
                      <Art name={partnerStatus?.art ?? "pin"} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{partnerStatus?.label ?? "Konum paylaştı"}</p>
                      {distanceKm != null && (
                        <p className="text-xs text-muted-foreground">
                          {distanceKm < 0.2 ? "Şu an yanındasınız!" : `≈ ${formatDistanceKm(distanceKm)} uzakta`}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">Henüz paylaşmadı.</p>
                )}
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setView("location")}>
                  {myLoc ? "Haritada Gör" : "Konumunu Paylaş"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={item}>
            <Card className="h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <Crosshair className="h-4 w-4 text-primary" />
                  Sıradaki buluşma
                </div>
                {meeting && meetingCountdown ? (
                  <>
                    <p className="mt-3 font-semibold text-lg leading-tight">{meeting.title}</p>
                    <p className={`mt-1 text-sm font-bold ${meetingCountdown.done ? "text-primary" : ""}`}>
                      {meetingCountdown.text}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">Buluşma planlayın; geri sayım ikinize de görünsün.</p>
                )}
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setView("location")}>
                  {meeting ? "Gör" : "Planla"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Günün sözü */}
        <motion.div variants={item}>
          <Card className="bg-secondary/60 border-secondary">
            <CardContent className="p-5 flex gap-3">
              <Quote className="h-5 w-5 shrink-0 text-primary mt-0.5" />
              <div>
                <p className="font-display italic text-base sm:text-lg leading-relaxed">
                  &ldquo;{quote?.text}&rdquo;
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">— {quote?.author}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* İstatistikler */}
        <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: CheckCircle2, label: "Tamamlanan görev", value: `${doneTodos}/${totalTodos}` },
            { icon: Heart, label: "Favori date", value: favorites?.length ?? 0 },
            { icon: Sparkles, label: "Yapılan date", value: doneDates?.length ?? 0 },
            { icon: Trophy, label: "Oynanan test", value: quizzes?.length ?? 0 },
            { icon: MailOpen, label: "Yeni not", value: unreadNotes },
            { icon: Target, label: "Görev tamamlama", value: `${Math.round((doneChallenges / totalChallenges) * 100)}%` },
            { icon: BookHeart, label: "Kayıtlı anı", value: memories?.length ?? 0 },
            { icon: Gift, label: "Hediye fikri", value: wishes?.length ?? 0 },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="items-center">
                <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                  <Icon className="h-4.5 w-4.5 text-primary" />
                  <span className="text-xl font-bold">{stat.value}</span>
                  <span className="text-[11px] text-muted-foreground leading-tight">{stat.label}</span>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* Hızlı aksiyonlar */}
        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Button size="lg" className="h-auto py-4 justify-start gap-3" onClick={() => setView("scratch")}>
            <Gift className="h-5 w-5" />
            <span className="text-left">
              <span className="block font-semibold">Kazı Kartı Aç</span>
              <span className="block text-xs font-normal opacity-80">Sürpriz date önerisi</span>
            </span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-auto py-4 justify-start gap-3"
            onClick={() => setView("dates")}
          >
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-left">
              <span className="block font-semibold">Date Önerisi Al</span>
              <span className="block text-xs font-normal text-muted-foreground">
                60+ fikir arasından
              </span>
            </span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-auto py-4 justify-start gap-3 relative"
            onClick={() => setView("games")}
          >
            <Gamepad2 className="h-5 w-5 text-primary" />
            {myPendingQuiz > 0 && (
              <span className="absolute right-3 top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-white">
                {myPendingQuiz}
              </span>
            )}
            <span className="text-left">
              <span className="block font-semibold">Oyna</span>
              <span className="block text-xs font-normal text-muted-foreground">
                {myPendingQuiz > 0 ? "Partnerin seni bekliyor!" : "İkinize oyunlar"}
              </span>
            </span>
          </Button>
        </motion.div>

        {/* Yeni notlar hatırlatması */}
        {unreadNotes > 0 && (
          <motion.div variants={item}>
            <Card>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MailOpen className="h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm truncate">
                    <span className="font-semibold">{partnerName}</span>&nbsp;adlı partnerinden {unreadNotes} yeni notun var.
                  </p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => setView("notes")}>
                  Oku
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Bekleyen görev hatırlatması */}
        {todos && todos.some((t) => !t.isDone) && (
          <motion.div variants={item}>
            <Card>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ListTodo className="h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm truncate">
                    <span className="font-semibold">
                      {todos.filter((t) => !t.isDone).length} görev
                    </span>{" "}
                    daha bekliyor. Biri belki bugüne değer?
                  </p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => setView("todos")}>
                  Gör
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
