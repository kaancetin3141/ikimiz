"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Gift, Loader2, Lock, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { WISH_SUGGESTIONS } from "@/lib/content/daily";
import { formatTRShort } from "@/lib/dates";
import type { WishItemData } from "@/lib/app-types";

export function WishesView() {
  const { toast } = useToast();
  const { wishes, me, partnerName, refreshWishes } = useIkimizStore();
  const [tab, setTab] = useState<"mine" | "partner">("mine");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    void refreshWishes();
  }, [refreshWishes]);

  const items = wishes ?? [];
  const myItems = items.filter((w) => w.ownerId === me?.id);
  const partnerItems = items.filter((w) => w.ownerId !== me?.id);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      toast({ title: "Başlık en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    setAdding(true);
    try {
      await api("/api/wishes", {
        method: "POST",
        body: JSON.stringify({ title: trimmed, note: note.trim() || null }),
      });
      setTitle("");
      setNote("");
      await refreshWishes();
      toast({ title: "Listeye eklendi", description: "Partnerin bunu gizlice alabilir." });
    } catch (err) {
      toast({
        title: "Eklenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/wishes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshWishes();
      toast({ title: "Listeden çıkarıldı" });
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

  async function handleToggle(item: WishItemData) {
    setBusyId(item.id);
    const bought = !item.boughtByMe;
    try {
      await api("/api/wishes", {
        method: "PATCH",
        body: JSON.stringify({ id: item.id, isBought: bought }),
      });
      await refreshWishes();
      toast({ title: bought ? "Gizlice işaretlendi — sırrını koruyoruz" : "İşaret kaldırıldı" });
    } catch (err) {
      toast({
        title: "İşaretlenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Gift className="h-6 w-6 text-primary" />
          Hediye Listesi
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          İstediğin şeyleri listeye ekle; partnerin gizlice alabilir. Aldığını sen asla görmezsin!
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-2.5 py-0.5 text-xs text-muted-foreground">
          <Lock className="h-3 w-3" />
          Gizli alışveriş modu açık
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "mine" | "partner")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="mine">Benim Listem</TabsTrigger>
          <TabsTrigger value="partner">{partnerName()}'in Listesi</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "mine" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <form onSubmit={handleAdd} className="space-y-2.5">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ne istiyorsun?"
                  maxLength={120}
                  aria-label="Hediye başlığı"
                />
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Not (opsiyonel)"
                  maxLength={200}
                  aria-label="Hediye notu (opsiyonel)"
                />
                <Button type="submit" disabled={adding} className="w-full sm:w-auto">
                  {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Listeye Ekle
                </Button>
              </form>
              <div className="mt-4 border-t pt-3">
                <p className="mb-2 text-xs text-muted-foreground">Fikir mi lazım? Birini seç:</p>
                <div className="flex flex-wrap gap-2">
                  {WISH_SUGGESTIONS.map((s) => (
                    <Button
                      key={s}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 rounded-full text-xs"
                      onClick={() => setTitle(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {wishes === null ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Yükleniyor...</p>
          ) : myItems.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-muted-foreground">
                Listen boş. Bir şeyler eklemeye ne dersin?
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-2.5">
              <AnimatePresence initial={false}>
                {myItems.map((item) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card>
                      <CardContent className="flex items-start gap-3 p-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug">{item.title}</p>
                          {item.note && (
                            <p className="mt-0.5 text-sm text-muted-foreground">{item.note}</p>
                          )}
                          <p className="mt-1.5 text-[10px] text-muted-foreground">
                            {formatTRShort(item.createdAt)} tarihinde eklendi
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(item.id)}
                          disabled={busyId === item.id}
                          aria-label="Sil"
                        >
                          {busyId === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      )}

      {tab === "partner" && (
        <div>
          {wishes === null ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Yükleniyor...</p>
          ) : partnerItems.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-muted-foreground">
                Partnerinin listesi henüz boş.
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-2.5">
              <AnimatePresence initial={false}>
                {partnerItems.map((item) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card>
                      <CardContent className="flex items-start gap-3 p-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug">{item.title}</p>
                          {item.note && (
                            <p className="mt-0.5 text-sm text-muted-foreground">{item.note}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          {item.boughtByMe ? (
                            <>
                              <Badge variant="secondary" className="gap-1">
                                <Lock className="h-3 w-3" />
                                Aldın (gizli)
                              </Badge>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleToggle(item)}
                                disabled={busyId === item.id}
                              >
                                {busyId === item.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Check className="h-4 w-4" />
                                )}
                                Geri Al
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleToggle(item)}
                                disabled={busyId === item.id}
                              >
                                {busyId === item.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <ShoppingBag className="h-4 w-4" />
                                )}
                                Aldım
                              </Button>
                              <p className="text-xs text-muted-foreground">
                                işaretle, o hiçbir şey görmez
                              </p>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      )}
    </motion.div>
  );
}
