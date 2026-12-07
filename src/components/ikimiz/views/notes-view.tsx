"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Loader2, MailOpen, PenLine, Send, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { formatTR } from "@/lib/dates";
import { useIkimizStore } from "@/lib/store";
import type { NoteItem } from "@/lib/app-types";

const SUGGESTIONS = [
  "Seni seviyorum",
  "Bugün çok güzeldin",
  "İyi geceler aşkım",
  "Çok özledim seni",
  "Akşam buluşalım mı?",
  "Teşekkürler her şey için",
];

function NoteRow({
  note,
  isOwn,
  senderLabel,
  onDelete,
  onMarkRead,
  busy,
}: {
  note: NoteItem;
  isOwn: boolean;
  senderLabel: string;
  onDelete: (id: string) => void;
  onMarkRead: (id: string) => void;
  busy: boolean;
}) {
  const unread = !isOwn && !note.isRead;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`${isOwn ? "bg-secondary/60" : ""} ${
          unread ? "border-primary/40 cursor-pointer" : ""
        }`}
        onClick={unread ? () => onMarkRead(note.id) : undefined}
        role={unread ? "button" : undefined}
        tabIndex={unread ? 0 : undefined}
        aria-label={unread ? "Notu okundu işaretle" : undefined}
        onKeyDown={
          unread
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onMarkRead(note.id);
                }
              }
            : undefined
        }
      >
        <CardContent className="p-3.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium">{senderLabel}</span>
            {unread && (
              <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0">
                Yeni
              </Badge>
            )}
            <span className="ml-auto text-xs text-muted-foreground">{formatTR(note.createdAt)}</span>
            {isOwn && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground hover:text-destructive"
                onClick={() => onDelete(note.id)}
                disabled={busy}
                aria-label="Notu sil"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Sil
              </Button>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-snug whitespace-pre-wrap break-words">{note.text}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function NotesView() {
  const { toast } = useToast();
  const { notes, me, partnerName, refreshNotes } = useIkimizStore();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void refreshNotes();
  }, [refreshNotes]);

  const list = notes ?? [];
  const unreadCount = list.filter((n) => n.fromId !== me?.id && !n.isRead).length;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      await api("/api/notes", {
        method: "POST",
        body: JSON.stringify({ text: trimmed }),
      });
      setText("");
      await refreshNotes();
      toast({ title: "Not gönderildi!" });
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

  async function handleMarkRead(id: string) {
    try {
      await api("/api/notes", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      await refreshNotes();
    } catch (err) {
      toast({
        title: "Okundu işaretlenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/notes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshNotes();
      toast({ title: "Silindi" });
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Heart className="h-6 w-6 text-primary" />
          Sevgi Notları
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Küçük notlar, büyük gülümsemeler. Partnerine bir şeyler yaz.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <form onSubmit={handleSend}>
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <PenLine className="h-4 w-4 text-primary" />
                Yeni not
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Bir şeyler yaz..."
                className="min-h-24"
                maxLength={500}
                aria-label="Not metni"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground">{text.length}/500</span>
                <Button type="submit" disabled={sending || !text.trim()} className="gap-1.5">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Gönder
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <Button
                    key={s}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full text-xs"
                    onClick={() => setText(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </form>
      </motion.div>

      {notes === null ? (
        <p className="text-center text-sm text-muted-foreground py-4">Yükleniyor...</p>
      ) : list.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground">
            <span className="flex flex-col items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              Henüz not yok. İlk notu sen yaz!
            </span>
          </CardContent>
        </Card>
      ) : (
        <>
          {unreadCount > 0 && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MailOpen className="h-4 w-4 text-primary" />
              {unreadCount} yeni not
            </p>
          )}
          <div className="space-y-3">
            {list.map((n) => {
              const isOwn = n.fromId === me?.id;
              return (
                <NoteRow
                  key={n.id}
                  note={n}
                  isOwn={isOwn}
                  senderLabel={isOwn ? "Sen" : partnerName()}
                  onDelete={handleDelete}
                  onMarkRead={handleMarkRead}
                  busy={busyId === n.id}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
