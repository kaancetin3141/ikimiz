"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Angry,
  ArrowLeft,
  ArrowUpDown,
  Ban,
  Brain,
  Check,
  CircleCheck,
  Clock,
  Dices,
  Droplets,
  Flame,
  Gamepad2,
  Ghost,
  Glasses,
  HeartCrack,
  HeartPulse,
  HelpCircle,
  Heart,
  Layers,
  ListOrdered,
  Loader2,
  MessageCircleQuestion,
  Mic,
  Orbit,
  Paintbrush,
  Percent,
  Puzzle,
  RefreshCw,
  Scale,
  Send,
  Sparkles,
  Star,
  Swords,
  Thermometer,
  Timer,
  Trophy,
  Users,
  VideoOff,
  Wine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import type { QuizData } from "@/lib/app-types";
import { formatTRShort } from "@/lib/dates";
import {
  MOST_LIKELY,
  QUIZ_QUESTIONS,
  TRUTH_DARE_ITEMS,
  WOULD_YOU_RATHER,
} from "@/lib/content/games";
import { TRUTH_DARE_LEVEL_LABELS, type TruthDareLevel } from "@/lib/content/types";
import { OkNokGame, HicOlmadimGame, OnUzerindenGame } from "@/components/ikimiz/games/compare-games";
import { YasakliKelimeGame, SessizSinemaGame, SiseCevirmeGame } from "@/components/ikimiz/games/party-games";
import { AsmacaGame, SicakSogukGame, KorSiralamaGame } from "@/components/ikimiz/games/word-games";
import { OmuGame } from "@/components/ikimiz/games/o-mu-bu-mu";
import { SoruKartlariGame } from "@/components/ikimiz/games/soru-kartlari";
import { AskOlcerGame } from "@/components/ikimiz/games/ask-olcer";
import { SinirKriziGame, KacKizarsinGame, UtanirmisinGame, AldatmakGame } from "@/components/ikimiz/games/tolerance-games";
import { TerletenGame } from "@/components/ikimiz/games/terleten-game";
import { Challenge54321Game, BilmeceGame } from "@/components/ikimiz/games/challenge-games";
import { CizBakalimGame } from "@/components/ikimiz/games/draw-game";
import { QuizNightGame } from "@/components/ikimiz/games/quiz-night";
import { TierListGame } from "@/components/ikimiz/games/tier-list";
import { BurcUyumuGame } from "@/components/ikimiz/games/burc-uyumu";
import { TahminOyunu } from "@/components/ikimiz/games/tahmin-oyunu";
import { MemoryMatchGame } from "@/components/ikimiz/games/memory-match";
import { XoxGame } from "@/components/ikimiz/games/xox";

// ---------- Yardımcılar ----------

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeAnswer(s: string): string {
  return s.toLocaleLowerCase("tr-TR").trim().replace(/\s+/g, " ");
}

/** Tekrar etmeyen deste: bittiğinde yeniden karılır */
function useDeck<T>(items: T[]) {
  const [deck, setDeck] = useState<T[]>(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const draw = useCallback(() => {
    if (index + 1 >= deck.length) {
      setDeck(shuffle(items));
      setIndex(0);
    } else {
      setIndex(index + 1);
    }
  }, [index, deck.length, items]);
  const current = deck[index] ?? items[0];
  return { current, draw };
}

// ---------- Beni Tanı Testi ----------

function QuizGame({ onBack }: { onBack: () => void }) {
  const { toast } = useToast();
  const { quizzes, me, refreshQuizzes, partnerName } = useIkimizStore();
  const [mode, setMode] = useState<"list" | "create" | "play" | "result">("list");
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);

  // Oluşturma formu
  const [createQuestions, setCreateQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // Tahmin formu
  const [guesses, setGuesses] = useState<string[]>([]);

  // Sonuç incelemesi
  const [correctFlags, setCorrectFlags] = useState<boolean[]>([]);
  const [sending, setSending] = useState(false);

  const myQuizzes = quizzes ?? [];

  function startCreate() {
    const qs = shuffle(QUIZ_QUESTIONS).slice(0, 5);
    setCreateQuestions(qs.map((q) => q.question));
    setAnswers(new Array(5).fill(""));
    setMode("create");
  }

  function reshuffleQuestions() {
    const qs = shuffle(QUIZ_QUESTIONS).slice(0, 5);
    setCreateQuestions(qs.map((q) => q.question));
    setAnswers(new Array(5).fill(""));
  }

  async function submitCreate() {
    if (answers.some((a) => a.trim().length === 0)) {
      toast({ title: "Tüm cevapları doldurmalısın", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      await api("/api/quiz", {
        method: "POST",
        body: JSON.stringify({
          questions: createQuestions.map((q, i) => ({ question: q, answer: answers[i].trim() })),
        }),
      });
      await refreshQuizzes();
      toast({
        title: "Testin hazır!",
        description: `${partnerName()} tahmin edince sonuç ikinize de görünecek.`,
      });
      setMode("list");
    } catch (err) {
      toast({
        title: "Oluşturulamadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  }

  function startPlay(quiz: QuizData) {
    setActiveQuiz(quiz);
    setGuesses(new Array(quiz.questions.length).fill(""));
    setMode("play");
  }

  function submitGuesses() {
    if (!activeQuiz) return;
    if (guesses.some((g) => g.trim().length === 0)) {
      toast({ title: "Tüm tahminleri doldurmalısın", variant: "destructive" });
      return;
    }
    const flags = activeQuiz.questions.map((q, i) =>
      normalizeAnswer(q.creatorAnswer ?? "") === normalizeAnswer(guesses[i])
    );
    setCorrectFlags(flags);
    setMode("result");
  }

  async function saveResult() {
    if (!activeQuiz) return;
    setSending(true);
    try {
      await api(`/api/quiz/${activeQuiz.id}/answer`, {
        method: "POST",
        body: JSON.stringify({
          answers: activeQuiz.questions.map((q, i) => ({
            questionId: q.id,
            guess: guesses[i].trim(),
            isCorrect: correctFlags[i],
          })),
        }),
      });
      await refreshQuizzes();
      const score = correctFlags.filter(Boolean).length;
      toast({
        title: `Sonuç: ${score}/${activeQuiz.questions.length}`,
        description:
          score === activeQuiz.questions.length
            ? "Tam isabet! Birbirinizi çok iyi tanıyorsunuz."
            : "Sonuçlar ikinizin de görünecek.",
      });
      setMode("list");
      setActiveQuiz(null);
    } catch (err) {
      toast({
        title: "Kaydedilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">Beni Tanı Testi</h2>
          <p className="text-xs text-muted-foreground">
            Cevapla, partnerin tahmin etsin. Cevaplar tahmin edilene kadar gizli kalır.
          </p>
        </div>
      </div>

      {mode === "list" && (
        <div className="space-y-3">
          <Button className="w-full" size="lg" onClick={startCreate}>
            <Sparkles className="h-4 w-4" />
            Yeni Test Oluştur
          </Button>

          {myQuizzes.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-muted-foreground text-sm">
                Henüz test yok. İlk testi sen oluştur, partnerin tahmin etsin.
              </CardContent>
            </Card>
          )}

          {myQuizzes.map((q) => {
            const isMine = q.creatorId === me?.id;
            const pendingForMe = q.status === "bekliyor" && !isMine;
            return (
              <Card key={q.id} className={pendingForMe ? "border-primary/50" : ""}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      q.status === "tamamlandi"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : pendingForMe
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {q.status === "tamamlandi" ? (
                      <Trophy className="h-5 w-5" />
                    ) : pendingForMe ? (
                      <MessageCircleQuestion className="h-5 w-5" />
                    ) : (
                      <Clock className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">
                      {isMine ? `Senin testin` : `${partnerName()}'in testi`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {q.questionCount} soru · {formatTRShort(q.createdAt)}
                      {q.status === "tamamlandi" && ` · Sonuç ${q.score}/${q.questionCount}`}
                    </p>
                  </div>
                  {pendingForMe ? (
                    <Button size="sm" onClick={() => startPlay(q)}>
                      Tahmin Et
                    </Button>
                  ) : q.status === "tamamlandi" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveQuiz(q);
                        setMode("result");
                        setCorrectFlags(
                          q.questions.map((question) => question.isCorrect ?? false)
                        );
                        setGuesses(
                          q.questions.map((question) => question.guesserAnswer ?? "")
                        );
                      }}
                    >
                      Sonucu Gör
                    </Button>
                  ) : (
                    <Badge variant="secondary">Tahmin bekliyor</Badge>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {mode === "create" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Kendin hakkında cevapla — {partnerName()} tahmin edecek.
            </p>
            <Button variant="outline" size="sm" onClick={reshuffleQuestions}>
              <RefreshCw className="h-3.5 w-3.5" />
              Soruları Değiştir
            </Button>
          </div>
          {createQuestions.map((q, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <p className="text-sm font-medium">
                  {i + 1}. {q}
                </p>
                <Input
                  value={answers[i]}
                  onChange={(e) => {
                    const next = [...answers];
                    next[i] = e.target.value;
                    setAnswers(next);
                  }}
                  placeholder="Cevabın..."
                  maxLength={200}
                />
              </CardContent>
            </Card>
          ))}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setMode("list")}>
              Vazgeç
            </Button>
            <Button className="flex-1" onClick={submitCreate} disabled={creating}>
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Testi Yayınla
            </Button>
          </div>
        </div>
      )}

      {mode === "play" && activeQuiz && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {partnerName()} bu soruları cevapladı. Sen tahmin et!
          </p>
          {activeQuiz.questions.map((q, i) => (
            <Card key={q.id}>
              <CardContent className="p-4 space-y-2">
                <p className="text-sm font-medium">
                  {i + 1}. {q.question}
                </p>
                <Input
                  value={guesses[i]}
                  onChange={(e) => {
                    const next = [...guesses];
                    next[i] = e.target.value;
                    setGuesses(next);
                  }}
                  placeholder="Tahminin..."
                  maxLength={200}
                />
              </CardContent>
            </Card>
          ))}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setMode("list")}>
              Vazgeç
            </Button>
            <Button className="flex-1" onClick={submitGuesses}>
              <Send className="h-4 w-4" />
              Tahminleri Gönder
            </Button>
          </div>
        </div>
      )}

      {mode === "result" && activeQuiz && (
        <div className="space-y-4">
          <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
            <CardContent className="p-5 text-center">
              <p className="text-sm text-muted-foreground">Tahmin sonucun</p>
              <p className="font-display text-4xl font-bold mt-1">
                {correctFlags.filter(Boolean).length}
                <span className="text-xl text-muted-foreground">/{activeQuiz.questions.length}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Bildiklerini kontrol edip sonucu kaydet.
              </p>
            </CardContent>
          </Card>

          {activeQuiz.questions.map((q, i) => (
            <Card key={q.id}>
              <CardContent className="p-4 space-y-2.5">
                <p className="text-sm font-medium">
                  {i + 1}. {q.question}
                </p>
                <div className="grid gap-1.5 text-xs">
                  <div className="flex gap-2">
                    <span className="text-muted-foreground w-20 shrink-0">Gerçek:</span>
                    <span className="font-medium">{q.creatorAnswer}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground w-20 shrink-0">Tahminin:</span>
                    <span>{guesses[i]}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const next = [...correctFlags];
                      next[i] = true;
                      setCorrectFlags(next);
                    }}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      correctFlags[i] ? "bg-emerald-600 text-white border-emerald-600" : "hover:bg-muted"
                    }`}
                  >
                    Bildim
                  </button>
                  <button
                    onClick={() => {
                      const next = [...correctFlags];
                      next[i] = false;
                      setCorrectFlags(next);
                    }}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      !correctFlags[i] ? "bg-destructive text-white border-destructive" : "hover:bg-muted"
                    }`}
                  >
                    Bilemedim
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}

          {activeQuiz.status === "tamamlandi" ? (
            <Button variant="outline" className="w-full" onClick={() => setMode("list")}>
              Listeye Dön
            </Button>
          ) : (
            <Button className="w-full" size="lg" onClick={saveResult} disabled={sending}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Sonucu Kaydet
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- İkimizden Hangisi? ----------

function MostLikelyGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const { current, draw } = useDeck(MOST_LIKELY);
  const [pick, pickSet] = useState<"me" | "partner" | null>(null);
  const [scores, setScores] = useState({ me: 0, partner: 0 });

  function choose(who: "me" | "partner") {
    pickSet(who);
    setScores((s) => ({ ...s, [who]: s[who] + 1 }));
  }

  function next() {
    pickSet(null);
    draw();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">İkimizden Hangisi?</h2>
          <p className="text-xs text-muted-foreground">Soruyu okuyun, birlikte karar verin.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-8 sm:p-10 text-center min-h-40 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="font-display text-xl sm:text-2xl font-semibold leading-relaxed"
            >
              {current.text}
            </motion.p>
          </AnimatePresence>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => !pick && choose("me")}
          disabled={!!pick}
          className={`rounded-2xl border-2 p-5 text-center font-semibold transition-all ${
            pick === "me"
              ? "border-primary bg-primary text-primary-foreground scale-[1.02]"
              : "hover:border-primary/50 hover:bg-muted"
          }`}
        >
          <Users className="h-5 w-5 mx-auto mb-1.5" />
          {me?.name}
          <span className="block text-xs font-normal opacity-70 mt-0.5">{scores.me} kez</span>
        </button>
        <button
          onClick={() => !pick && choose("partner")}
          disabled={!!pick}
          className={`rounded-2xl border-2 p-5 text-center font-semibold transition-all ${
            pick === "partner"
              ? "border-primary bg-primary text-primary-foreground scale-[1.02]"
              : "hover:border-primary/50 hover:bg-muted"
          }`}
        >
          <Heart className="h-5 w-5 mx-auto mb-1.5" />
          {partnerName()}
          <span className="block text-xs font-normal opacity-70 mt-0.5">{scores.partner} kez</span>
        </button>
      </div>

      {pick && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Button className="w-full" size="lg" onClick={next}>
            <Dices className="h-4 w-4" />
            Sıradaki Soru
          </Button>
        </motion.div>
      )}
    </div>
  );
}

// ---------- Doğruluk mu Cesaret mi? ----------

function TruthDareGame({ onBack }: { onBack: () => void }) {
  const { me, partnerName } = useIkimizStore();
  const [level, setLevel] = useState<TruthDareLevel>("hafif");
  const [turn, setTurn] = useState<"me" | "partner">("me");
  const [item, setItem] = useState<(typeof TRUTH_DARE_ITEMS)[number] | null>(null);

  const pool = useMemo(
    () => TRUTH_DARE_ITEMS.filter((i) => i.level === level),
    [level]
  );
  const [drawnIds, setDrawnIds] = useState<string[]>([]);

  function draw(type: "dogruluk" | "cesaret") {
    const typed = pool.filter((i) => i.type === type);
    const fresh = typed.filter((i) => !drawnIds.includes(i.id));
    const source = fresh.length > 0 ? fresh : typed;
    const pick = source[Math.floor(Math.random() * source.length)];
    setItem(pick);
    setDrawnIds((prev) => {
      const nextIds = [...prev, pick.id];
      return nextIds.length >= pool.length - 2 ? [] : nextIds;
    });
  }

  function next() {
    setItem(null);
    setTurn((t) => (t === "me" ? "partner" : "me"));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">Doğruluk mu Cesaret mi?</h2>
          <p className="text-xs text-muted-foreground">Seviyeyi seçin, sırayla çekin.</p>
        </div>
      </div>

      <div className="flex gap-2 justify-center">
        {(["hafif", "orta", "cesur"] as TruthDareLevel[]).map((l) => (
          <button
            key={l}
            onClick={() => {
              setLevel(l);
              setItem(null);
              setDrawnIds([]);
            }}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              level === l ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
            }`}
            aria-pressed={level === l}
          >
            {TRUTH_DARE_LEVEL_LABELS[l]}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-3.5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
            {turn === "me" ? (me?.name?.charAt(0) ?? "?") : partnerName().charAt(0)}
          </div>
          <p className="text-sm">
            Sıra: <span className="font-semibold">{turn === "me" ? me?.name : partnerName()}</span>
          </p>
        </CardContent>
      </Card>

      {!item ? (
        <div className="grid grid-cols-2 gap-3">
          <Button
            size="lg"
            variant="outline"
            className="h-24 flex-col gap-1.5"
            onClick={() => draw("dogruluk")}
          >
            <HelpCircle className="h-6 w-6 text-primary" />
            <span className="font-semibold">Doğruluk</span>
            <span className="text-[11px] font-normal text-muted-foreground">Bir gerçeği anlat</span>
          </Button>
          <Button size="lg" className="h-24 flex-col gap-1.5" onClick={() => draw("cesaret")}>
            <Sparkles className="h-6 w-6" />
            <span className="font-semibold">Cesaret</span>
            <span className="text-[11px] font-normal opacity-80">Bir görevi yap</span>
          </Button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card
            className={`border-2 ${
              item.type === "cesaret" ? "border-primary/50" : "border-amber-500/50"
            }`}
          >
            <CardContent className="p-8 sm:p-10 text-center min-h-36 flex flex-col items-center justify-center gap-3">
              <Badge variant="secondary">
                {item.type === "dogruluk" ? "Doğruluk" : "Cesaret"} · {TRUTH_DARE_LEVEL_LABELS[item.level]}
              </Badge>
              <p className="font-display text-lg sm:text-xl font-semibold leading-relaxed">
                {item.text}
              </p>
            </CardContent>
          </Card>
          <Button className="w-full mt-3" size="lg" onClick={next}>
            <RefreshCw className="h-4 w-4" />
            Sıra Değiştir ve Devam
          </Button>
        </motion.div>
      )}
    </div>
  );
}

// ---------- Hangisini Seçerdin? ----------

function WouldYouRatherGame({ onBack }: { onBack: () => void }) {
  const { current, draw } = useDeck(WOULD_YOU_RATHER);
  const [pick, pickSet] = useState<"a" | "b" | null>(null);
  const [counts, setCounts] = useState({ a: 0, b: 0 });

  function next() {
    pickSet(null);
    draw();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">Hangisini Seçerdin?</h2>
          <p className="text-xs text-muted-foreground">
            Seç, gerekçelendir, partnerine de sor. Küçük ikilemler, büyük sohbetler.
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">İkimizden hangisi daha çok sen?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => {
            if (pick) return;
            pickSet("a");
            setCounts((c) => ({ ...c, a: c.a + 1 }));
          }}
          className={`rounded-2xl border-2 p-6 text-center font-medium leading-relaxed transition-all ${
            pick === "a"
              ? "border-primary bg-primary/10 scale-[1.02]"
              : "hover:border-primary/40 hover:bg-muted"
          }`}
        >
          <Scale className="h-5 w-5 mx-auto mb-2 text-primary" />
          {current.optionA}
          {counts.a > 0 && (
            <span className="block text-[10px] text-muted-foreground mt-2">{counts.a} kez seçildi</span>
          )}
        </button>
        <button
          onClick={() => {
            if (pick) return;
            pickSet("b");
            setCounts((c) => ({ ...c, b: c.b + 1 }));
          }}
          className={`rounded-2xl border-2 p-6 text-center font-medium leading-relaxed transition-all ${
            pick === "b"
              ? "border-primary bg-primary/10 scale-[1.02]"
              : "hover:border-primary/40 hover:bg-muted"
          }`}
        >
          <Scale className="h-5 w-5 mx-auto mb-2 rotate-180 text-primary" />
          {current.optionB}
          {counts.b > 0 && (
            <span className="block text-[10px] text-muted-foreground mt-2">{counts.b} kez seçildi</span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {pick && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="bg-secondary/60">
              <CardContent className="p-4 text-center text-sm">
                Güzel seçim! Şimdi partnerine de sor, aynı mı diyecek?
              </CardContent>
            </Card>
            <Button className="w-full mt-3" size="lg" onClick={next}>
              <Dices className="h-4 w-4" />
              Sonraki İkilem
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Ana görünüm ----------

const GAMES = [
  // Klasikler
  {
    key: "quiz",
    title: "Beni Tanı Testi",
    desc: "Cevapla, partnerin tahmin etsin. Cevaplar gizli kalır.",
    icon: MessageCircleQuestion,
    className: "bg-rose-500/10 text-rose-500",
    section: "Klasikler",
  },
  {
    key: "xox",
    title: "XOX",
    desc: "Klasik üç taş: ikinize karşı ya da bilgisayara karşı oyna.",
    icon: Swords,
    className: "bg-rose-500/10 text-rose-500",
    section: "Klasikler",
  },
  {
    key: "truth-dare",
    title: "Doğruluk mu Cesaret mi?",
    desc: "Seviyeni seç: hafif, orta veya cesur.",
    icon: Sparkles,
    className: "bg-amber-500/10 text-amber-600",
    section: "Klasikler",
  },
  {
    key: "wyr",
    title: "Hangisini Seçerdin?",
    desc: "Zor ikilemler, uzun sohbetler.",
    icon: Scale,
    className: "bg-violet-500/10 text-violet-500",
    section: "Klasikler",
  },
  {
    key: "most-likely",
    title: "İkimizden Hangisi?",
    desc: "Komik sorular, samimi itiraflar.",
    icon: Users,
    className: "bg-emerald-500/10 text-emerald-600",
    section: "Klasikler",
  },
  // İtiraf & Sınır
  {
    key: "oknok",
    title: "Ok mu Nok mu?",
    desc: "İlişki sınırları: ikiniz ayrı ayrı karar verin, farklı düştüğünüzde sohbet başlar.",
    icon: CircleCheck,
    className: "bg-teal-500/10 text-teal-600",
    section: "İtiraf & Sınır",
  },
  {
    key: "hic",
    title: "Hiç Olmadım",
    desc: "İtiraf kartları: yaptım mı, yapmadım mı? Karşılaştır ve konuş.",
    icon: Ban,
    className: "bg-orange-500/10 text-orange-600",
    section: "İtiraf & Sınır",
  },
  {
    key: "kart",
    title: "Soru Kartları",
    desc: "8 özel deste: Gece 03:00, Köşeye Sıkıştıran, Terleten ve dahası.",
    icon: Layers,
    className: "bg-pink-500/10 text-pink-600",
    section: "İtiraf & Sınır",
  },
  {
    key: "puan",
    title: "10 Üzerinden 10 Ama?",
    desc: "Viral trend: ideal partner ama bir şartla. İkiniz puan verin.",
    icon: Star,
    className: "bg-yellow-500/10 text-yellow-600",
    section: "İtiraf & Sınır",
  },
  // Parti & Tahmin
  {
    key: "yasakli",
    title: "Yasaklı Kelime",
    desc: "Yasak kelimeleri söylemeden anlat! 60 saniye, bol kahkaha.",
    icon: Mic,
    className: "bg-red-500/10 text-red-600",
    section: "Parti & Tahmin",
  },
  {
    key: "sessiz",
    title: "Sessiz Sinema",
    desc: "Filmi söylemeden canlandır, partnerin tahmin etsin.",
    icon: VideoOff,
    className: "bg-slate-500/10 text-slate-600",
    section: "Parti & Tahmin",
  },
  {
    key: "sise",
    title: "Şişe Çevirme",
    desc: "Şişeyi çevir; kime gelirse doğruluk ya da cesaret çeker.",
    icon: Wine,
    className: "bg-fuchsia-500/10 text-fuchsia-600",
    section: "Parti & Tahmin",
  },
  {
    key: "omu",
    title: "O mu Bu mu?",
    desc: "16 seçenek, tek şampiyon. 10 kategori turnuvası — tartışma garantili.",
    icon: Swords,
    className: "bg-lime-500/10 text-lime-600",
    section: "Parti & Tahmin",
  },
  // Beceri & Eğlence
  {
    key: "asmaca",
    title: "Asmaca",
    desc: "Kelimeyi harf harf tahmin et, altı yanlışta kalp biter!",
    icon: Puzzle,
    className: "bg-indigo-500/10 text-indigo-500",
    section: "Beceri & Eğlence",
  },
  {
    key: "sicak",
    title: "Sıcak Soğuk",
    desc: "Gizli sayıyı 8 tahminde bul; sıcak mı soğuk mu diye yol gösterir.",
    icon: Thermometer,
    className: "bg-cyan-500/10 text-cyan-600",
    section: "Beceri & Eğlence",
  },
  {
    key: "sort",
    title: "Kör Sıralama",
    desc: "Gelen sayıları görmeden küçükten büyüğe diz! Tek kişilik refleks oyunu.",
    icon: ArrowUpDown,
    className: "bg-emerald-500/10 text-emerald-600",
    section: "Beceri & Eğlence",
  },
  {
    key: "ask",
    title: "Aşk Ölçer",
    desc: "İsimlerinize göre eğlenceli kimya ölçer. Sonuçlar tartışmalı olabilir.",
    icon: HeartPulse,
    className: "bg-rose-500/10 text-rose-500",
    section: "Beceri & Eğlence",
  },
  {
    key: "ciz",
    title: "Çiz Bakalım",
    desc: "Parmağınla çiz, partnerin yazarak tahmin etsin. 60 saniye, bol dağınık çizgi!",
    icon: Paintbrush,
    className: "bg-orange-500/10 text-orange-600",
    section: "Beceri & Eğlence",
  },
  {
    key: "tier",
    title: "Tier List İkilisi",
    desc: "Maddeleri S'den D'ye sıralayın; uyum yüzdeniz karşınızda.",
    icon: ListOrdered,
    className: "bg-purple-500/10 text-purple-600",
    section: "Beceri & Eğlence",
  },
  {
    key: "hafiza",
    title: "Hafıza Eşleştirme",
    desc: "Kalpli kartları çevir, eşleri bul. En az hamlede bitiren kazanır!",
    icon: Layers,
    className: "bg-violet-500/10 text-violet-500",
    section: "Beceri & Eğlence",
  },
  // Kıskançlık & Sınır
  {
    key: "sinir-krizi",
    title: "Sinir Krizi mi? Biter mi?",
    desc: "Takmam / Kavga çıkarırım / Biterim — ikiniz ayrı ayrı karar verin, sertlik skoru çıksın.",
    icon: Flame,
    className: "bg-red-500/10 text-red-600",
    section: "Kıskançlık & Sınır",
  },
  {
    key: "kizarsin",
    title: "Kaç Kızarsın?",
    desc: "Partnerin bunu izinsiz yapsa kızgınlık çubuğun kaçta? Gizlice puanlayın.",
    icon: Angry,
    className: "bg-amber-500/10 text-amber-600",
    section: "Kıskançlık & Sınır",
  },
  {
    key: "utanir",
    title: "Utanır mısın?",
    desc: "Partnerin toplum içinde bunu yapsa: Takmam / Utanırım / Yerin dibine girerim.",
    icon: Ghost,
    className: "bg-pink-500/10 text-pink-600",
    section: "Kıskançlık & Sınır",
  },
  {
    key: "aldatmak",
    title: "Aldatmak mı? Değil mi?",
    desc: "Mikro aldatma senaryoları: sence bu aldatmak mı? İkiniz de gizlice cevaplayın.",
    icon: HeartCrack,
    className: "bg-rose-500/10 text-rose-600",
    section: "Kıskançlık & Sınır",
  },
  {
    key: "terleten",
    title: "Terleten Sorular",
    desc: "Biri cevaplar, diğeri terletme puanı verir. Sonunda ter profili çıksın!",
    icon: Droplets,
    className: "bg-cyan-500/10 text-cyan-600",
    section: "Kıskançlık & Sınır",
  },
  // Turnuva & Yarışma
  {
    key: "tahmin",
    title: "Cevabını Tahmin Et",
    desc: "Gerçek cevabını gizlice seç, partnerin tahmin etsin. Uyum yüzdeniz çıkacak.",
    icon: Percent,
    className: "bg-emerald-500/10 text-emerald-600",
    section: "Turnuva & Yarışma",
  },
  {
    key: "quiz-night",
    title: "Bilgi Yarışması",
    desc: "Aynı sorulara ikiniz de cevap verin; en çok doğru bilen kazansın.",
    icon: Brain,
    className: "bg-teal-500/10 text-teal-600",
    section: "Turnuva & Yarışma",
  },
  {
    key: "burc",
    title: "Burç Uyumu",
    desc: "Burçlarınızı seçin; element uyumu, skor ve tavsiye karşınızda.",
    icon: Orbit,
    className: "bg-violet-500/10 text-violet-500",
    section: "Turnuva & Yarışma",
  },
  {
    key: "54321",
    title: "5-4-3-2-1 Challenge",
    desc: "TikTok viral: süre bitmeden say, en çok söyleyen kazansın. 4 mod.",
    icon: Timer,
    className: "bg-fuchsia-500/10 text-fuchsia-600",
    section: "Turnuva & Yarışma",
  },
  {
    key: "bilmece",
    title: "Bilemeyeceği Şeyler",
    desc: "Kendi dünyandan bir şey göster, partnerin biliyor mu bakalım. TikTok trendi.",
    icon: Glasses,
    className: "bg-slate-500/10 text-slate-600",
    section: "Turnuva & Yarışma",
  },
] as const;

type GameKey = (typeof GAMES)[number]["key"];

const SECTIONS = ["Klasikler", "İtiraf & Sınır", "Kıskançlık & Sınır", "Parti & Tahmin", "Beceri & Eğlence", "Turnuva & Yarışma"] as const;

export function GamesView() {
  const [game, setGame] = useState<GameKey | null>(null);
  const { quizzes, me, refreshQuizzes } = useIkimizStore();

  useEffect(() => {
    refreshQuizzes();
  }, [refreshQuizzes]);

  const pendingQuiz =
    quizzes?.find((q) => q.status === "bekliyor" && q.creatorId !== me?.id) ?? null;

  if (game === "quiz") return <QuizGame onBack={() => setGame(null)} />;
  if (game === "most-likely") return <MostLikelyGame onBack={() => setGame(null)} />;
  if (game === "truth-dare") return <TruthDareGame onBack={() => setGame(null)} />;
  if (game === "wyr") return <WouldYouRatherGame onBack={() => setGame(null)} />;
  if (game === "oknok") return <OkNokGame onBack={() => setGame(null)} />;
  if (game === "hic") return <HicOlmadimGame onBack={() => setGame(null)} />;
  if (game === "kart") return <SoruKartlariGame onBack={() => setGame(null)} />;
  if (game === "puan") return <OnUzerindenGame onBack={() => setGame(null)} />;
  if (game === "yasakli") return <YasakliKelimeGame onBack={() => setGame(null)} />;
  if (game === "sessiz") return <SessizSinemaGame onBack={() => setGame(null)} />;
  if (game === "sise") return <SiseCevirmeGame onBack={() => setGame(null)} />;
  if (game === "omu") return <OmuGame onBack={() => setGame(null)} />;
  if (game === "asmaca") return <AsmacaGame onBack={() => setGame(null)} />;
  if (game === "sicak") return <SicakSogukGame onBack={() => setGame(null)} />;
  if (game === "sort") return <KorSiralamaGame onBack={() => setGame(null)} />;
  if (game === "ask") return <AskOlcerGame onBack={() => setGame(null)} />;
  if (game === "sinir-krizi") return <SinirKriziGame onBack={() => setGame(null)} />;
  if (game === "kizarsin") return <KacKizarsinGame onBack={() => setGame(null)} />;
  if (game === "utanir") return <UtanirmisinGame onBack={() => setGame(null)} />;
  if (game === "aldatmak") return <AldatmakGame onBack={() => setGame(null)} />;
  if (game === "terleten") return <TerletenGame onBack={() => setGame(null)} />;
  if (game === "tahmin") return <TahminOyunu onBack={() => setGame(null)} />;
  if (game === "quiz-night") return <QuizNightGame onBack={() => setGame(null)} />;
  if (game === "burc") return <BurcUyumuGame onBack={() => setGame(null)} />;
  if (game === "54321") return <Challenge54321Game onBack={() => setGame(null)} />;
  if (game === "bilmece") return <BilmeceGame onBack={() => setGame(null)} />;
  if (game === "ciz") return <CizBakalimGame onBack={() => setGame(null)} />;
  if (game === "tier") return <TierListGame onBack={() => setGame(null)} />;
  if (game === "hafiza") return <MemoryMatchGame onBack={() => setGame(null)} />;
  if (game === "xox") return <XoxGame onBack={() => setGame(null)} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Gamepad2 className="h-6 w-6 text-primary" />
          Oyunlar
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {GAMES.length} oyun — birbirinizi tanımak, gülmek ve sohbeti başlatmak için ikinize özel.
        </p>
      </div>

      {pendingQuiz && (
        <Card className="border-primary/50 bg-gradient-to-r from-primary/10 to-transparent">
          <CardContent className="p-4 flex items-center gap-3">
            <MessageCircleQuestion className="h-6 w-6 shrink-0 text-primary" />
            <p className="text-sm flex-1">
              <span className="font-semibold">Partnerinin testi seni bekliyor!</span> Cevaplarını
              tahmin et, sonucu görün.
            </p>
            <Button size="sm" onClick={() => setGame("quiz")}>
              Git
            </Button>
          </CardContent>
        </Card>
      )}

      {SECTIONS.map((section) => {
        const games = GAMES.filter((g) => g.section === section);
        if (games.length === 0) return null;
        return (
          <section key={section} className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              {section}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {games.map((g) => {
                const Icon = g.icon;
                return (
                  <button
                    key={g.key}
                    onClick={() => setGame(g.key)}
                    className="text-left rounded-2xl border bg-card p-5 hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5"
                  >
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${g.className}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 font-semibold">{g.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{g.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
