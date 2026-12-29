"use client";

import { useMemo, useState } from "react";
import { Bus, CircleDot, Drama, Gift, HandCoins, House, Loader2, Plane, Plus, ShoppingCart, Trash2, Utensils, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { localKey } from "@/lib/calendar";
import { balanceFor, formatMoney, parseAmount, SETTLEMENT, type ExpenseCategory } from "@/lib/expenses";
import { useIkimizStore } from "@/lib/store";

const CATEGORIES: Record<ExpenseCategory, { label: string; icon: React.ElementType }> = {
  yemek: { label: "Yemek", icon: Utensils },
  market: { label: "Market", icon: ShoppingCart },
  ev: { label: "Ev", icon: House },
  eglence: { label: "Eğlence", icon: Drama },
  ulasim: { label: "Ulaşım", icon: Bus },
  seyahat: { label: "Seyahat", icon: Plane },
  hediye: { label: "Hediye", icon: Gift },
  diger: { label: "Diğer", icon: CircleDot },
};

function Choice({ label, options, value, onChange }: {
  label: string;
  options: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => onChange(v)}
            className={`min-h-11 rounded-xl border px-3 py-2 text-sm transition-colors ${
              value === v ? "border-primary bg-primary/10 font-semibold text-primary" : "hover:bg-muted"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ExpensesView() {
  const { toast } = useToast();
  const { expenses, me, couple, refreshExpenses } = useIkimizStore();
  const partner = couple?.partner ?? null;
  const today = localKey(new Date());
  const [open, setOpen] = useState(false);
  const [settleOpen, setSettleOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("yemek");
  const [payer, setPayer] = useState("ben");
  const [split, setSplit] = useState("yari");
  const [day, setDay] = useState(today);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => expenses ?? [], [expenses]);
  const balance = me && partner ? balanceFor(rows, me.id, partner.id) : 0;
  const month = today.slice(0, 7);
  const monthly = useMemo(() => {
    const totals = new Map<string, number>();
    let sum = 0;
    for (const e of rows) {
      if (e.category === SETTLEMENT || !e.dayKey.startsWith(month)) continue;
      totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
      sum += e.amount;
    }
    return { sum, list: [...totals].sort((a, b) => b[1] - a[1]) };
  }, [rows, month]);

  const fail = (what: string, err: unknown) =>
    toast({ title: what, description: err instanceof Error ? err.message : "Tekrar dene.", variant: "destructive" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const kurus = parseAmount(amount);
    if (title.trim().length < 2) {
      toast({ title: "Başlık en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    if (kurus === null) {
      toast({ title: "Geçerli bir tutar yaz", description: "Örnek: 250 ya da 1.250,50", variant: "destructive" });
      return;
    }
    if (!day) {
      toast({ title: "Tarih seçmelisin", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await api("/api/expenses", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), amount: kurus, category, split, dayKey: day, paidByMe: payer === "ben" }),
      });
      await refreshExpenses();
      setOpen(false);
      setTitle("");
      setAmount("");
      toast({ title: "Harcama eklendi" });
    } catch (err) {
      fail("Eklenemedi", err);
    } finally {
      setSaving(false);
    }
  }

  async function handleSettle() {
    setSaving(true);
    try {
      await api("/api/expenses", { method: "POST", body: JSON.stringify({ settle: true }) });
      toast({ title: "Ödeştiniz", description: "Bakiye sıfırlandı." });
    } catch (err) {
      fail("Kaydedilemedi", err);
    } finally {
      await refreshExpenses();
      setSettleOpen(false);
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/expenses?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshExpenses();
      toast({ title: "Kayıt silindi" });
    } catch (err) {
      fail("Silinemedi", err);
    } finally {
      setBusyId(null);
    }
  }

  const nameOf = (id: string) => (id === me?.id ? "Sen" : id === partner?.id ? partner.name : "Eski partnerin");
  const balanceText = !partner
    ? "Partnerin katılınca harcamaları paylaşabilirsiniz"
    : balance === 0
      ? "Ödeştiniz, borç yok"
      : balance > 0
        ? `${partner.name} sana borçlu`
        : `Senin borcun (${partner.name})`;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            Harcamalar
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Kim ne ödedi, kim kime borçlu; hesabı uygulama tutsun.</p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            if (o) setDay(today);
            setOpen(o);
          }}
        >
          <DialogTrigger asChild>
            <Button className="shrink-0" disabled={!partner} aria-label="Harcama ekle">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Harcama Ekle</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] overflow-y-auto scroll-thin">
            <DialogHeader>
              <DialogTitle>Yeni Harcama</DialogTitle>
              <DialogDescription>Kaydı ikiniz de görürsünüz.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="ex-amount">Tutar (₺)</Label>
                  <Input id="ex-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="250,50" maxLength={14} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ex-day">Tarih</Label>
                  <Input id="ex-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ex-title">Ne için?</Label>
                <Input id="ex-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Akşam yemeği, market..." maxLength={80} />
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Tür</legend>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.entries(CATEGORIES) as [ExpenseCategory, (typeof CATEGORIES)["ev"]][]).map(([key, cfg]) => {
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={category === key}
                        onClick={() => setCategory(key)}
                        className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border text-xs transition-colors ${
                          category === key ? "border-primary bg-primary/10 font-semibold text-primary" : "hover:bg-muted"
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <Choice label="Kim ödedi?" options={[["ben", "Ben"], ["partner", partner?.name ?? "Partnerim"]]} value={payer} onChange={setPayer} />
              <Choice
                label="Nasıl paylaşılsın?"
                options={[["yari", "Yarı yarıya"], ["tam", payer === "ben" ? "Tamamı onun" : "Tamamı benim"]]}
                value={split}
                onChange={setSplit}
              />
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Ekleniyor..." : "Harcamayı Ekle"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">{balanceText}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{formatMoney(Math.abs(balance))}</p>
            {balance !== 0 && (
              <Dialog open={settleOpen} onOpenChange={setSettleOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="mt-3">
                    <HandCoins className="h-4 w-4" />
                    Ödeştik
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Bakiye kapatılsın mı?</DialogTitle>
                    <DialogDescription>
                      {formatMoney(Math.abs(balance))} ödendi olarak kaydedilir. Para uygulama üzerinden gönderilmez.
                    </DialogDescription>
                  </DialogHeader>
                  <Button onClick={handleSettle} disabled={saving}>{saving ? "Kaydediliyor..." : "Evet, ödendi"}</Button>
                </DialogContent>
              </Dialog>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Bu ay birlikte</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{formatMoney(monthly.sum)}</p>
            <div className="mt-3 space-y-2">
              {monthly.list.slice(0, 4).map(([key, total]) => (
                <div key={key} className="text-xs">
                  <div className="flex justify-between gap-2">
                    <span>{CATEGORIES[key as ExpenseCategory]?.label ?? "Diğer"}</span>
                    <span className="tabular-nums text-muted-foreground">{formatMoney(total)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(total / monthly.sum) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {expenses === null ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Yükleniyor...</p>
      ) : rows.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center text-muted-foreground">
            <Wallet className="h-7 w-7 text-primary" />
            <p>Henüz harcama yok. İlk ortak hesabınızı ekleyin.</p>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((e) => {
            const settled = e.category === SETTLEMENT;
            const Icon = settled ? HandCoins : (CATEGORIES[e.category as ExpenseCategory] ?? CATEGORIES.diger).icon;
            const how = settled ? "borç kapandı" : e.split === "tam" ? "karşı taraf için" : "yarı yarıya";
            return (
              <li key={e.id}>
                <Card>
                  <CardContent className="flex items-center gap-3 p-3.5">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${settled ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-primary/10 text-primary"}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug break-words">{e.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {new Date(`${e.dayKey}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} · Ödeyen: {nameOf(e.paidById)} · {how}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums">{formatMoney(e.amount)}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(e.id)}
                      disabled={busyId === e.id}
                      aria-label={`${e.title} kaydını sil`}
                    >
                      {busyId === e.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
