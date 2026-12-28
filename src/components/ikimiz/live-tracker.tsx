"use client";

import { useEffect, useState } from "react";
import { Pause, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { readBattery } from "@/lib/battery";
import { haversineKm, speedKmh, type Fix } from "@/lib/geo";
import { deviceId, setLive } from "@/lib/live-device";
import { useIkimizStore } from "@/lib/store";

const SEND_EVERY_MS = 15_000;
const STILL_EVERY_MS = 60_000;
const SEEN_EVERY_MS = 60_000;
// Telefon hız vermezse hız bu kadar aralıklı iki konumdan hesaplanır
const SPEED_STEP_MS = 5000;

/** Uygulama ekrandayken true */
function useVisible(): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

/**
 * Kişinin kendi açtığı paylaşımları yürütür: canlı konum ve son görülme.
 * Canlı konum açıkken her ekranda uyarı şeridi görünür ve oradan duraklatılır.
 * Web uygulaması kapalıyken konum alamaz; yalnızca ekrandayken gönderilir.
 */
export function LiveTracker() {
  const settings = useIkimizStore((s) => s.location?.settings);
  const partnerName = useIkimizStore((s) => s.partnerName);
  const refreshLocation = useIkimizStore((s) => s.refreshLocation);
  const { toast } = useToast();
  const visible = useVisible();
  const [denied, setDenied] = useState(false);
  const [pausing, setPausing] = useState(false);

  const live = Boolean(settings?.liveDevice);
  const liveHere = live && settings?.liveDevice === deviceId();
  const shareLastSeen = settings?.shareLastSeen ?? false;

  useEffect(() => {
    if (!shareLastSeen || !visible) return;
    const ping = () => void api("/api/presence", { method: "POST" }).catch(() => {});
    ping();
    const t = setInterval(ping, SEEN_EVERY_MS);
    return () => clearInterval(t);
  }, [shareLastSeen, visible]);

  useEffect(() => {
    if (!liveHere || !visible || !("geolocation" in navigator)) return;
    let latest: Fix | null = null;
    let speedBase: Fix | null = null;
    let speed: number | null = null;
    let sent: { fix: Fix; at: number } | null = null;
    let busy = false;
    let stopped = false;

    const send = async () => {
      if (!latest || busy) return;
      const now = Date.now();
      const fix = latest;
      const moved = !sent || haversineKm(sent.fix.lat, sent.fix.lng, fix.lat, fix.lng) > 0.015;
      if (sent && now - sent.at < (moved ? SEND_EVERY_MS - 1000 : STILL_EVERY_MS)) return;
      // Hareket eden telefon sürekli yeni konum verir; 20 sn'dir vermiyorsa duruyordur
      const current = now - fix.at > 20_000 ? 0 : speed;
      busy = true;
      try {
        await api("/api/location", {
          method: "PUT",
          body: JSON.stringify({
            lat: fix.lat,
            lng: fix.lng,
            accuracy: Math.min(Math.round(fix.accuracy), 100_000),
            speedKmh: current == null ? null : Math.min(current, 1500),
            battery: await readBattery(),
            liveDevice: deviceId(),
          }),
        });
        sent = { fix, at: now };
      } catch {
        // Bağlantı yoksa sonraki turda yeniden denenir
      } finally {
        busy = false;
        if (!stopped) void refreshLocation();
      }
    };

    const watch = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) => {
        setDenied(false);
        const first = !latest;
        latest = {
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy,
          at: timestamp,
          speed: coords.speed,
        };
        if (coords.speed != null || !speedBase || latest.at - speedBase.at >= SPEED_STEP_MS) {
          speed = speedKmh(speedBase, latest);
          speedBase = latest;
        }
        if (first) void send();
      },
      (err) => setDenied(err.code === err.PERMISSION_DENIED),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 30_000 }
    );
    const t = setInterval(send, SEND_EVERY_MS);
    return () => {
      stopped = true;
      navigator.geolocation.clearWatch(watch);
      clearInterval(t);
    };
  }, [liveHere, visible, refreshLocation]);

  if (!live) return null;

  async function pause() {
    setPausing(true);
    try {
      await setLive(false);
    } catch {
      toast({ title: "Duraklatılamadı", description: "İnternetini kontrol edip tekrar dene.", variant: "destructive" });
    } finally {
      setPausing(false);
    }
  }

  return (
    <div
      role="status"
      className="flex items-center gap-2.5 border-b border-primary/20 bg-accent px-4 text-accent-foreground py-2 text-sm"
    >
      <Radio className="h-4 w-4 shrink-0 text-primary" />
      <p className="min-w-0 flex-1 leading-snug">
        {denied && liveHere
          ? "Konum izni kapalı, canlı konumun gönderilemiyor."
          : `Canlı konumunu ${partnerName()} görüyor${liveHere ? "." : " (diğer cihazından)."}`}
      </p>
      <Button size="sm" variant="outline" className="shrink-0" onClick={pause} disabled={pausing}>
        <Pause className="h-3.5 w-3.5" />
        Duraklat
      </Button>
    </div>
  );
}
