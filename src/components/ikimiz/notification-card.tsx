"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { disablePush, enablePush, syncPush, type PushState } from "@/lib/push-client";

const INFO: Record<PushState, string> = {
  on: "Bu cihazda açık. Yeni mesaj, sevgi notu, canlı konum ve yaklaşan özel günler bildirilir.",
  off: "Yeni mesaj, sevgi notu ve yaklaşan özel günler uygulama kapalıyken de telefonuna gelsin.",
  blocked: "Bildirim izni kapalı. Telefonunun ayarlarından İkimiz için bildirimlere izin ver.",
  "ios-install": "iPhone'da önce Safari'de Paylaş > Ana Ekrana Ekle'ye dokun, sonra İkimiz'i ana ekrandan aç.",
  unsupported: "Bu tarayıcı telefon bildirimlerini desteklemiyor.",
};

export function NotificationCard() {
  const { toast } = useToast();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void syncPush().then((s) => alive && setState(s));
    return () => {
      alive = false;
    };
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      toast({
        title: "Olmadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  const test = () =>
    run(async () => {
      const { sent } = await api<{ sent: number }>("/api/push", { method: "PUT" });
      toast(
        sent > 0
          ? { title: "Deneme bildirimi gönderildi" }
          : { title: "Bildirim ulaşmadı", description: "Kapatıp yeniden açmayı dene.", variant: "destructive" }
      );
    });

  const Icon = state === "on" ? BellRing : state === "blocked" || state === "unsupported" ? BellOff : Bell;

  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <Icon className="h-4.5 w-4.5 text-primary" />
          Telefon bildirimleri
        </div>
        {state && <p className="text-xs text-muted-foreground">{INFO[state]}</p>}
        {state === "off" && (
          <Button onClick={() => run(async () => setState(await enablePush()))} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
            Bildirimleri Aç
          </Button>
        )}
        {state === "on" && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={test} disabled={busy}>
              Deneme gönder
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await disablePush();
                  setState("off");
                })
              }
            >
              Kapat
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
