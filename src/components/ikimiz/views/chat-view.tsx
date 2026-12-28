"use client";

// Anlık sohbet: partnerinle mesajlaş (Between tarzı kalp bültenleriyle)

import { Art } from "@/components/ikimiz/art/art";
import type { ArtName } from "@/lib/art/art";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Loader2, MessagesSquare, Send, Smile, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import type { ChatMessageData } from "@/lib/app-types";

// Hızlı tepki butonları
const QUICK_REACTIONS: { kind: string; art: ArtName; label: string }[] = [
  { kind: "heart", art: "kalp", label: "Kalp gönder" },
  { kind: "kiss", art: "opucuk", label: "Öpücük gönder" },
  { kind: "hug", art: "sarilma", label: "Sarılma gönder" },
];

const SUGGESTIONS = [
  "Aşkım naber?",
  "Bugün buluşalım mı?",
  "Akşam haber ver",
  "Özledim seni",
  "İyi geceler",
];

function timeLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function dayLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(d, today)) return "Bugün";
  if (isSameDay(d, yesterday)) return "Dün";
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

function MessageBubble({
  message,
  isOwn,
  senderLabel,
  onDelete,
  busy,
}: {
  message: ChatMessageData;
  isOwn: boolean;
  senderLabel: string;
  onDelete: (id: string) => void;
  busy: boolean;
}) {
  const reaction = QUICK_REACTIONS.find((r) => r.kind === message.kind);
  const isBig =
    message.kind !== "text" ||
    (message.text != null &&
      message.text.length <= 4 &&
      /\p{Extended_Pictographic}/u.test(message.text) &&
      !/[a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/.test(message.text));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18 }}
      className={`flex items-end gap-1.5 ${isOwn ? "justify-end" : "justify-start"}`}
    >
      {isOwn && (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 rounded-full text-muted-foreground/60 hover:text-destructive opacity-0 group-hover:opacity-100 focus:opacity-100 max-sm:opacity-60"
          onClick={() => onDelete(message.id)}
          disabled={busy}
          aria-label="Mesajı sil"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
      <div
        className={`group max-w-[78%] sm:max-w-[64%] ${
          isBig
            ? "rounded-2xl px-2 py-1"
            : isOwn
              ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground px-3.5 py-2"
              : "rounded-2xl rounded-bl-md bg-muted px-3.5 py-2"
        }`}
      >
        {!isOwn && !isBig && (
          <p className="text-[10px] font-semibold text-primary mb-0.5">{senderLabel}</p>
        )}
        {isBig ? (
          <p className="text-4xl leading-none py-0.5" role="img">
            {reaction ? <Art name={reaction.art} title={reaction.label} /> : message.text}
          </p>
        ) : (
          <p className="text-sm leading-snug whitespace-pre-wrap break-words">{message.text}</p>
        )}
        <p
          className={`mt-0.5 text-[10px] ${
            isOwn && !isBig ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          {timeLabel(message.createdAt)}
        </p>
      </div>
    </motion.div>
  );
}

export function ChatView() {
  const { toast } = useToast();
  const { me, partnerName, chatMessages, refreshChat } = useIkimizStore();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void refreshChat();
  }, [refreshChat]);

  // Sohbet açıkken 4 saniyede bir artımlı yenile (partner mesajları gelsin)
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") void refreshChat();
    }, 4000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshChat();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshChat]);

  // Yeni mesajda en alta kay
  const messages = useMemo(() => chatMessages ?? [], [chatMessages]);
  const lastId = messages.length > 0 ? messages[messages.length - 1].id : null;
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [lastId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      await api("/api/chat", {
        method: "POST",
        body: JSON.stringify({ kind: "text", text: trimmed }),
      });
      setText("");
      await refreshChat();
    } catch (err) {
      toast({
        title: "Gönderilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  }

  async function handleQuick(kind: string) {
    try {
      await api("/api/chat", { method: "POST", body: JSON.stringify({ kind }) });
      await refreshChat();
    } catch (err) {
      toast({
        title: "Gönderilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/chat?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      // Silme sonrası tam liste yenile (artımlı silmeyi yakalayamaz)
      const data = await api<{ messages: ChatMessageData[] }>("/api/chat");
      useIkimizStore.setState({ chatMessages: data.messages });
    } catch (err) {
      toast({
        title: "Silinemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  }

  // Günü ayıran başlıklar için satır listesi
  const visible = messages.filter((m) => m.kind === "text" || m.text);
  const rows: (
    | { type: "day"; label: string; key: string }
    | { type: "msg"; message: ChatMessageData }
  )[] = [];
  let lastDay = "";
  for (const m of visible) {
    const day = dayLabel(m.createdAt);
    if (day !== lastDay) {
      lastDay = day;
      rows.push({ type: "day", label: day, key: `day-${m.id}` });
    }
    rows.push({ type: "msg", message: m });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <MessagesSquare className="h-6 w-6 text-primary" />
          Sohbet
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {partnerName()} ile anlık mesajlaş. Kalp, öpücük ve sarılmayı tek dokunuşla gönder.
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {/* Mesaj listesi */}
          <div
            ref={listRef}
            className="h-[46vh] sm:h-[52vh] overflow-y-auto px-4 py-4 space-y-2.5 scroll-smooth"
            aria-label="Sohbet mesajları"
            aria-live="polite"
          >
            {chatMessages === null ? (
              <p className="text-center text-sm text-muted-foreground py-8">Yükleniyor...</p>
            ) : visible.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-center text-muted-foreground py-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Heart className="h-6 w-6 text-primary" />
                </span>
                <p className="text-sm max-w-60">
                  Henüz mesaj yok. İlk mesajı sen yaz ya da bir kalp gönder!
                </p>
              </div>
            ) : (
              rows.map((row) => {
                if (row.type === "day") {
                  return (
                    <div key={row.key} className="flex items-center gap-2 py-2">
                      <span className="h-px flex-1 bg-border" aria-hidden="true" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {row.label}
                      </span>
                      <span className="h-px flex-1 bg-border" aria-hidden="true" />
                    </div>
                  );
                }
                const m = row.message;
                return (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    isOwn={m.fromId === me?.id}
                    senderLabel={m.fromId === me?.id ? "Sen" : partnerName()}
                    onDelete={handleDelete}
                    busy={busyId === m.id}
                  />
                );
              })
            )}
          </div>

          {/* Hızlı tepkiler */}
          <div className="flex items-center gap-2 px-4 pt-2 border-t">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Smile className="h-3.5 w-3.5" />
              Hızlı gönder:
            </span>
            <div className="flex gap-1">
              {QUICK_REACTIONS.map((r) => (
                <Button
                  key={r.kind}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full text-xl hover:bg-primary/10 transition-transform hover:scale-110"
                  onClick={() => handleQuick(r.kind)}
                  aria-label={r.label}
                  title={r.label}
                >
                  <Art name={r.art} />
                </Button>
              ))}
            </div>
          </div>

          {/* Giriş alanı */}
          <form onSubmit={handleSend} className="p-4 pt-2">
            <div className="flex items-center gap-2">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Bir mesaj yaz..."
                maxLength={1000}
                aria-label="Mesaj metni"
                className="flex-1 rounded-full"
              />
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 rounded-full shrink-0"
                disabled={sending || !text.trim()}
                aria-label="Mesajı gönder"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SUGGESTIONS.map((s) => (
                <Button
                  key={s}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 rounded-full text-xs px-3"
                  onClick={() => setText(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </form>
        </CardContent>
      </Card>

      <p className="text-[11px] text-muted-foreground text-center">
        Mesajlar yalnızca ikinizin özel alanında saklanır.
      </p>
    </div>
  );
}
