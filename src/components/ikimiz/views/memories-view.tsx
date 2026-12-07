"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookHeart,
  Cake,
  Camera,
  ChevronDown,
  Coffee,
  Heart,
  Leaf,
  Loader2,
  Music,
  Plane,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { formatTR } from "@/lib/dates";

const MEMORY_ICONS: Record<string, { icon: React.ElementType; label: string; className: string }> = {
  kalp: { icon: Heart, label: "Kalp", className: "bg-rose-500/10 text-rose-500" },
  yildiz: { icon: Star, label: "Yıldız", className: "bg-yellow-500/10 text-yellow-500" },
  pasta: { icon: Cake, label: "Pasta", className: "bg-amber-500/10 text-amber-500" },
  ucak: { icon: Plane, label: "Seyahat", className: "bg-sky-500/10 text-sky-500" },
  muzik: { icon: Music, label: "Müzik", className: "bg-violet-500/10 text-violet-500" },
  kamera: { icon: Camera, label: "Kamera", className: "bg-emerald-500/10 text-emerald-500" },
  kahve: { icon: Coffee, label: "Kahve", className: "bg-orange-500/10 text-orange-500" },
  yaprak: { icon: Leaf, label: "Yaprak", className: "bg-teal-500/10 text-teal-500" },
};

// Seçilen fotoğrafı istemcide küçült: en fazla 720px kenar, JPEG %78 kalite
async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 720;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Fotoğraf işlenemedi");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}

export function MemoriesView() {
  const { toast } = useToast();
  const { memories, me, partnerName, refreshMemories } = useIkimizStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [happenedAt, setHappenedAt] = useState("");
  const [note, setNote] = useState("");
  const [icon, setIcon] = useState("kalp");
  const [image, setImage] = useState<string | null>(null);
  const [processingImage, setProcessingImage] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshMemories();
  }, [refreshMemories]);

  async function handlePickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Sadece fotoğraf seçebilirsin", variant: "destructive" });
      return;
    }
    setProcessingImage(true);
    try {
      const dataUrl = await compressImage(file);
      setImage(dataUrl);
    } catch {
      toast({ title: "Fotoğraf işlenemedi", variant: "destructive" });
    } finally {
      setProcessingImage(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      toast({ title: "Başlık en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    if (!happenedAt) {
      toast({ title: "Tarih gerekli", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await api("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          happenedAt,
          note: note.trim() || null,
          icon,
          image,
        }),
      });
      await refreshMemories();
      toast({ title: "Anı kaydedildi!" });
      setOpen(false);
      setTitle("");
      setHappenedAt("");
      setNote("");
      setIcon("kalp");
      setImage(null);
    } catch (err) {
      toast({
        title: "Kaydedilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/api/memories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshMemories();
      toast({ title: "Anı silindi" });
    } catch (err) {
      toast({
        title: "Silinemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-5">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <BookHeart className="h-6 w-6 text-primary" />
              Anı Defteri
              {memories !== null && memories.length > 0 && (
                <Badge variant="secondary" className="text-xs font-medium">
                  {memories.length} anı
                </Badge>
              )}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Birlikte yaşadığınız güzel anları kaydedin; bir gün geriye dönüp bakın.
            </p>
          </div>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="shrink-0">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Yeni Anı Ekle</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="mt-4">
          <Card className="border-dashed bg-muted/30">
            <CardContent className="p-4 sm:p-5">
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="memory-title">Anının adı</Label>
                  <Input
                    id="memory-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Anının adı"
                    maxLength={120}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="memory-date">Tarih</Label>
                  <Input
                    id="memory-date"
                    type="date"
                    value={happenedAt}
                    onChange={(e) => setHappenedAt(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="memory-note">Not (opsiyonel)</Label>
                  <Textarea
                    id="memory-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ne oldu, nasıl hissettin?"
                    maxLength={500}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="memory-photo">Fotoğraf (opsiyonel)</Label>
                  {image ? (
                    <div className="flex items-center gap-3">
                      { }
                      <img
                        src={image}
                        alt="Seçilen fotoğraf önizlemesi"
                        className="h-16 w-16 rounded-xl object-cover border"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setImage(null)}
                        aria-label="Fotoğrafı kaldır"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Kaldır
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <input
                        id="memory-photo"
                        type="file"
                        accept="image/*"
                        onChange={handlePickImage}
                        className="sr-only"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-20 border-dashed flex-col gap-1"
                        onClick={() => document.getElementById("memory-photo")?.click()}
                        disabled={processingImage}
                      >
                        {processingImage ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-5 w-5 text-primary" />
                        )}
                        {processingImage ? "İşleniyor..." : "Fotoğraf seç"}
                      </Button>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Simgesi</Label>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {Object.entries(MEMORY_ICONS).map(([key, cfg]) => {
                      const Icon = cfg.icon;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setIcon(key)}
                          aria-label={cfg.label}
                          aria-pressed={icon === key}
                          className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                            icon === key
                              ? `${cfg.className} ring-2 ring-primary scale-105`
                              : "bg-muted hover:bg-muted/70"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Kaydet
                </Button>
              </form>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {memories === null && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p>Yükleniyor...</p>
          </CardContent>
        </Card>
      )}

      {memories !== null && memories.length > 0 && (
        <div className="relative">
          <div
            aria-hidden
            className="absolute left-[35px] top-4 bottom-4 hidden w-px bg-border sm:block"
          />
          <div className="relative space-y-4">
            <AnimatePresence initial={false}>
              {memories.map((m) => {
                const cfg = MEMORY_ICONS[m.icon] ?? MEMORY_ICONS.kalp;
                const Icon = cfg.icon;
                const mine = me?.id === m.createdById;
                return (
                  <motion.div
                    key={m.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Card>
                      <CardContent className="p-4 flex items-start gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${cfg.className}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium leading-snug">{m.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatTR(m.happenedAt)}
                          </p>
                          {m.note && (
                            <p className="text-sm text-muted-foreground mt-1.5 whitespace-pre-line">
                              {m.note}
                            </p>
                          )}
                          {m.image && (
                            <button
                              type="button"
                              onClick={() => setPreview(m.image)}
                              className="mt-2 block"
                              aria-label="Fotoğrafı büyüt"
                            >
                              { }
                              <img
                                src={m.image}
                                alt={`${m.title} fotoğrafı`}
                                className="w-full max-w-56 rounded-xl object-cover border hover:opacity-90 transition-opacity"
                              />
                            </button>
                          )}
                          <p className="text-[11px] text-muted-foreground mt-1.5">
                            Ekleyen: {mine ? "Sen" : partnerName()}
                          </p>
                        </div>
                        {mine && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(m.id)}
                            aria-label="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {memories !== null && memories.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground flex flex-col items-center gap-2">
            <Camera className="h-7 w-7 text-primary" />
            <p>Henüz anı yok. İlk anınızı kaydedin!</p>
          </CardContent>
        </Card>
      )}

      {/* Fotoğraf tam ekran önizleme */}
      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-lg p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Anı fotoğrafı</DialogTitle>
          </DialogHeader>
          {preview && (
             
            <img src={preview} alt="Anı fotoğrafı" className="w-full max-h-[70vh] object-contain bg-black/90" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
