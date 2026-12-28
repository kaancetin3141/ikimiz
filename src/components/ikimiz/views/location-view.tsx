"use client";

import { escapeHtml } from "@/lib/utils";
import { Art } from "@/components/ikimiz/art/art";
import { artSvg } from "@/lib/art/art";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Crosshair,
  Loader2,
  MapPin,
  Navigation,
  Pencil,
  Radio,
  RefreshCw,
  Thermometer,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import { STATUSES, statusByKey, weatherByCode } from "@/lib/content/location";
import { readBattery } from "@/lib/battery";
import { formatDistanceKm, haversineKm, roughTravelMinutes, speedLabel } from "@/lib/geo";
import { setLive } from "@/lib/live-device";
import type { LocationShareData } from "@/lib/app-types";
import { MapView, type MapPoint } from "@/components/ikimiz/map-view";

// "X dk önce" biçimi
function agoLabel(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "az önce";
  if (min < 60) return `${min} dk önce`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} saat önce`;
  return `${Math.floor(hr / 24)} gün önce`;
}

function BatteryIcon({ level }: { level: number }) {
  if (level <= 20) return <BatteryWarning className="h-4 w-4 text-destructive" />;
  if (level <= 45) return <BatteryLow className="h-4 w-4 text-amber-500" />;
  if (level <= 75) return <BatteryMedium className="h-4 w-4 text-amber-500" />;
  return <BatteryFull className="h-4 w-4 text-emerald-600" />;
}

/** Son iki dakikada konum geldiyse canlı sayılır; telefon kapanınca konum gelmez */
const isFresh = (share: LocationShareData) =>
  share.fixAt != null && Date.now() - new Date(share.fixAt).getTime() < 2 * 60000;

/** "Canlı · 54 km/sa" ya da "Son konum 12 dk önce" */
function whereLabel(share: LocationShareData): string | null {
  if (!share.fixAt) return null;
  if (!share.live || !isFresh(share)) return `Son konum ${agoLabel(share.fixAt)}`;
  return share.speedKmh == null ? "Canlı" : `Canlı · ${speedLabel(share.speedKmh)}`;
}

const seenLabel = (iso: string) =>
  Date.now() - new Date(iso).getTime() < 2 * 60000 ? "şu an uygulamada" : `uygulamayı en son ${agoLabel(iso)} açtı`;

interface WeatherState {
  temp: number | null;
  code: number | null;
}

export function LocationView() {
  const { toast } = useToast();
  const {
    me,
    location,
    meeting,
    refreshLocation,
    refreshMeeting,
    partnerName,
  } = useIkimizStore();

  const [sharing, setSharing] = useState(false);
  const [settingStatus, setSettingStatus] = useState<string | null>(null);
  const [pickMode, setPickMode] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [savingPick, setSavingPick] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [weather, setWeather] = useState<WeatherState>({ temp: null, code: null });
  const [weatherFor, setWeatherFor] = useState<string | null>(null);
  const [savingSetting, setSavingSetting] = useState(false);
  const [, forceTick] = useState(0);

  useEffect(() => {
    refreshLocation();
    refreshMeeting();
  }, [refreshLocation, refreshMeeting]);

  // "X dk önce" etiketleri için dakikalık tık
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 60000);
    return () => clearInterval(t);
  }, []);

  const mine = location?.mine ?? null;
  const partner = location?.partner ?? null;
  const settings = location?.settings;

  // Partner canlıyken harita daha sık yenilenir
  const partnerLive = partner?.live ?? false;
  useEffect(() => {
    if (!partnerLive) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") void refreshLocation();
    }, 10_000);
    return () => clearInterval(t);
  }, [partnerLive, refreshLocation]);

  const distanceKm = useMemo(() => {
    if (!mine?.lat || !mine?.lng || !partner?.lat || !partner?.lng) return null;
    // lat=0/lng=0 okyanus ortası; yine de hesaplarız ama gerçekçi değil
    return haversineKm(mine.lat, mine.lng, partner.lat, partner.lng);
  }, [mine, partner]);

  // Partnerin konumundaki hava (Open-Meteo)
  useEffect(() => {
    if (!partner?.lat || !partner?.lng) {
      setWeather({ temp: null, code: null });
      setWeatherFor(null);
      return;
    }
    const key = `${partner.lat.toFixed(3)},${partner.lng.toFixed(3)}`;
    if (weatherFor === key) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${partner.lat}&longitude=${partner.lng}&current=temperature_2m,weather_code`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          current?: { temperature_2m?: number; weather_code?: number };
        };
        if (cancelled || !data.current) return;
        setWeather({ temp: data.current.temperature_2m ?? null, code: data.current.weather_code ?? null });
        setWeatherFor(key);
      } catch {
        // sessizce geç
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [partner?.lat, partner?.lng, weatherFor]);

  const shareGeolocation = useCallback(async () => {
    if (!("geolocation" in navigator)) {
      toast({
        title: "Tarayıcın konumu desteklemiyor",
        description: "“Haritadan Seç” ile de paylaşabilirsin.",
        variant: "destructive",
      });
      return;
    }
    setSharing(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const battery = await readBattery();
          await api("/api/location", {
            method: "PUT",
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy),
              battery,
            }),
          });
          await refreshLocation();
          toast({ title: "Konumun paylaşıldı!", description: "Haritada ikiniz de görünüyorsunuz." });
        } catch (err) {
          toast({
            title: "Paylaşılamadı",
            description: err instanceof Error ? err.message : "Tekrar dene.",
            variant: "destructive",
          });
        } finally {
          setSharing(false);
        }
      },
      () => {
        setSharing(false);
        toast({
          title: "Konum alınamadı",
          description: "Tarayıcı izni verildi mi? İstersen “Haritadan Seç” ile paylaş.",
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }, [refreshLocation, toast]);

  const live = Boolean(settings?.liveDevice);

  async function toggleLive() {
    if (!live && !("geolocation" in navigator)) {
      toast({ title: "Tarayıcın konumu desteklemiyor", variant: "destructive" });
      return;
    }
    setSavingSetting(true);
    try {
      await setLive(!live);
      toast(
        live
          ? { title: "Canlı konum duraklatıldı", description: "Son konumun görünmeye devam eder. Silmek için Paylaşımı Durdur." }
          : { title: "Canlı konumun açık", description: `${partnerName()} konumunu ve hızını görüyor.` }
      );
    } catch (err) {
      toast({
        title: "Değiştirilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSavingSetting(false);
    }
  }

  async function toggleLastSeen(shareLastSeen: boolean) {
    setSavingSetting(true);
    try {
      await api("/api/presence", { method: "PATCH", body: JSON.stringify({ shareLastSeen }) });
      await refreshLocation();
    } catch (err) {
      toast({
        title: "Değiştirilemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSavingSetting(false);
    }
  }

  async function handlePick(lat: number, lng: number) {
    setPicked({ lat, lng });
  }

  async function sharePicked() {
    if (!picked) return;
    setSavingPick(true);
    try {
      const battery = await readBattery();
      await api("/api/location", {
        method: "PUT",
        body: JSON.stringify({ lat: picked.lat, lng: picked.lng, battery }),
      });
      await refreshLocation();
      setPickMode(false);
      setPicked(null);
      toast({ title: "Konumun paylaşıldı!" });
    } catch (err) {
      toast({
        title: "Paylaşılamadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSavingPick(false);
    }
  }

  async function handleStatus(status: string) {
    setSettingStatus(status);
    try {
      await api("/api/location", {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      await refreshLocation();
      toast({ title: "Durumun güncellendi" });
    } catch (err) {
      toast({
        title: "Güncellenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setSettingStatus(null);
    }
  }

  async function handleStop() {
    setStopping(true);
    try {
      await api("/api/location", { method: "DELETE" });
      await refreshLocation();
      toast({ title: "Paylaşım durduruldu", description: "Konum ve durum bilgilerin silindi." });
    } catch {
      toast({ title: "Durdurulamadı", variant: "destructive" });
    } finally {
      setStopping(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([refreshLocation(), refreshMeeting()]);
    } finally {
      setRefreshing(false);
    }
  }

  // Harita pinleri
  const points: MapPoint[] = useMemo(() => {
    const arr: MapPoint[] = [];
    if (mine?.lat != null && mine?.lng != null) {
      const st = mine.status ? statusByKey(mine.status) : undefined;
      arr.push({
        id: "me",
        lat: mine.lat,
        lng: mine.lng,
        label: "Sen",
        art: st?.art ?? "kalp",
        color: "#e11d48",
        popup: `<strong>Sen</strong>${st ? `<br/>${artSvg(st.art, 14)} ${st.label}` : ""}${mine.battery != null ? `<br/>Şarj %${mine.battery}` : ""}<br/><small>${whereLabel(mine) ?? ""}</small>`,
      });
    }
    if (partner?.lat != null && partner?.lng != null) {
      const st = partner.status ? statusByKey(partner.status) : undefined;
      arr.push({
        id: "partner",
        lat: partner.lat,
        lng: partner.lng,
        label: partner.name,
        art: st?.art ?? "kalpler",
        color: "#db2777",
        popup: `<strong>${escapeHtml(partner.name)}</strong>${st ? `<br/>${artSvg(st.art, 14)} ${st.label}` : ""}${partner.battery != null ? `<br/>Şarj %${partner.battery}` : ""}<br/><small>${whereLabel(partner) ?? ""}</small>`,
      });
    }
    return arr;
  }, [mine, partner]);

  const weatherInfo = weather.code != null ? weatherByCode(weather.code) : null;

  return (
    <div className="space-y-5">
      {/* Başlık */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            Neredesin?
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Konumunuzu ve durumunuzu paylaşın; haritada ikinizi görün.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={refreshing}
          aria-label="Yenile"
          className="shrink-0 mt-1"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Harita */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="overflow-hidden p-0">
          <div className="relative">
            <MapView
              points={points}
              pickMode={pickMode}
              onPick={handlePick}
              className="h-[300px] sm:h-[380px] w-full z-0"
            />
            {pickMode && (
              <div className="absolute left-3 top-3 z-10 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium shadow-sm border">
                Haritaya dokun: konum seç
              </div>
            )}
            {points.length === 0 && !pickMode && (
              <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
                <div className="rounded-2xl border bg-background/90 px-5 py-4 text-center shadow-sm backdrop-blur max-w-xs">
                  <MapPin className="mx-auto h-6 w-6 text-primary" />
                  <p className="mt-2 text-sm font-medium">Henüz kimse konum paylaşmadı</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Aşağıdaki butonla konumunu paylaş; {partnerName()} da paylaşırsa ikiniz haritada görünürsünüz.
                  </p>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 p-3 border-t">
            <Button size="sm" onClick={shareGeolocation} disabled={sharing || pickMode}>
              {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
              {mine?.lat != null ? "Konumumu Güncelle" : "Konumumu Paylaş"}
            </Button>
            {pickMode ? (
              <>
                <Button
                  size="sm"
                  variant="default"
                  onClick={sharePicked}
                  disabled={!picked || savingPick}
                >
                  {savingPick ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                  {picked ? "Seçilen Yeri Paylaş" : "Önce haritaya dokun"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPickMode(false);
                    setPicked(null);
                  }}
                >
                  İptal
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setPickMode(true)}>
                <Pencil className="h-4 w-4" />
                Haritadan Seç
              </Button>
            )}
            {mine && (
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive ml-auto"
                onClick={handleStop}
                disabled={stopping}
              >
                {stopping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Paylaşımı Durdur
              </Button>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Kendi paylaşım ayarlarım */}
      <Card>
        <CardContent className="p-4 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Radio className="h-5 w-5 text-primary" />
            {partnerName()} neyi görsün?
          </h2>
          <div className="flex items-start gap-3">
            <Label htmlFor="live-switch" className="flex-1 flex-col items-start gap-1">
              Canlı konum ve hız
              <span className="text-xs font-normal leading-snug text-muted-foreground">
                İkimiz ekranda açıkken konumun, hızın ve pilin güncellenir. Uygulamayı kapatınca son konumun kalır.
              </span>
            </Label>
            <Switch id="live-switch" checked={live} disabled={!settings || savingSetting} onCheckedChange={toggleLive} />
          </div>
          <div className="flex items-start gap-3">
            <Label htmlFor="seen-switch" className="flex-1 flex-col items-start gap-1">
              Son görülme
              <span className="text-xs font-normal leading-snug text-muted-foreground">
                İkimiz&apos;i en son ne zaman açtığın görünür. Telefonunu ne zaman açtığın değil.
              </span>
            </Label>
            <Switch
              id="seen-switch"
              checked={settings?.shareLastSeen ?? false}
              disabled={!settings || savingSetting}
              onCheckedChange={toggleLastSeen}
            />
          </div>
          <p className="border-t border-border/60 pt-3 text-xs text-muted-foreground">
            İkisini de yalnızca sen açıp kapatabilirsin, partnerin de kendisininkini. Gittiğin yerlerin geçmişi
            tutulmaz, yalnızca son konumun saklanır.
          </p>
        </CardContent>
      </Card>

      {/* Mesafe + hava */}
      {distanceKm != null && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
          <Card className="border-primary/30 bg-gradient-to-r from-primary/10 to-transparent">
            <CardContent className="p-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-2.5">
                <Navigation className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-lg font-bold leading-none">
                    {distanceKm < 0.2 ? "Yanındasınız!" : formatDistanceKm(distanceKm)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">aranızdaki mesafe</p>
                </div>
              </div>
              {distanceKm >= 0.2 && (
                <Badge variant="secondary">
                  ≈ {roughTravelMinutes(distanceKm)} dk yolculuk
                </Badge>
              )}
              {weather.temp != null && weatherInfo && (
                <div className="flex items-center gap-2.5">
                  <Thermometer className="h-5 w-5 text-primary" />
                  <p className="text-sm">
                    {partner?.name ?? "Partnerin"} yanında{" "}
                    <span className="font-bold">{Math.round(weather.temp)}°C</span>, {weatherInfo.label}{" "}
                    <Art name={weatherInfo.art} />
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* İkinizin durumları */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.1 }}>
        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Şu An Ne Yapıyorum?</h2>
              {mine?.status && (
                <Badge variant="outline" className="gap-1">
                  <span aria-hidden="true"><Art name={statusByKey(mine.status)?.art} /></span>
                  {statusByKey(mine.status)?.label}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {STATUSES.map((s) => {
                const selected = mine?.status === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => handleStatus(s.key)}
                    disabled={settingStatus !== null}
                    aria-pressed={selected}
                    className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border p-3 transition-all disabled:opacity-60 ${
                      selected
                        ? "ring-2 ring-primary bg-primary/10"
                        : "hover:border-primary/40 hover:bg-muted/50"
                    }`}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      <Art name={s.art} />
                    </span>
                    <span className="text-[11px] font-medium leading-tight text-center">{s.label}</span>
                  </button>
                );
              })}
            </div>
            {settingStatus && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Güncelleniyor...
              </p>
            )}

            {/* Partnerin durumu */}
            <div className="border-t border-border/60 pt-4 space-y-2.5">
              <p className="text-sm font-medium">{partnerName()} ne yapıyor?</p>
              {location?.partnerLastSeenAt && (
                <p className="text-xs text-muted-foreground">
                  {partnerName()} {seenLabel(location.partnerLastSeenAt)}
                </p>
              )}
              {partner ? (
                <div className="flex items-center gap-3.5 rounded-xl bg-secondary/60 p-3.5">
                  <span className="text-3xl leading-none" aria-hidden="true">
                    <Art name={partner.status ? statusByKey(partner.status)?.art ?? "pin" : "pin"} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {partner.status ? statusByKey(partner.status)?.label ?? "Bilinmiyor" : "Konum paylaştı"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2">
                      <span>{whereLabel(partner) ?? agoLabel(partner.updatedAt)}</span>
                      {partner.battery != null && (
                        <span className="inline-flex items-center gap-1">
                          <BatteryIcon level={partner.battery} />%{partner.battery}
                        </span>
                      )}
                      {partner.lat != null && partner.lng != null && (
                        <span>
                          {partner.lat.toFixed(3)}, {partner.lng.toFixed(3)}
                        </span>
                      )}
                    </p>
                    {partner.note ? (
                      <p className="text-xs text-muted-foreground mt-0.5">{partner.note}</p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-3.5">
                  <p className="text-sm text-muted-foreground">Henüz paylaşmadı.</p>
                </div>
              )}
              {mine && (
                <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" />
                  Senin paylaşımın {agoLabel(mine.updatedAt)} güncellendi
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Buluşma planı */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.15 }}>
        <MeetingCard />
      </motion.div>
    </div>
  );
}

// Buluşma geri sayımı (bu görünümün altında + dashboard'da özet)
export function MeetingCard() {
  const { meeting, refreshMeeting, partnerName } = useIkimizStore();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("19:00");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [, forceTick] = useState(0);
  const { toast } = useToast();

  // Dakikalık tık: geri sayımı güncelle
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (meeting && !editing) {
      setTitle(meeting.title);
      const d = new Date(meeting.meetingAt);
      setDateStr(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
      );
      setTimeStr(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
      setNote(meeting.note ?? "");
    }
  }, [meeting, editing]);

  function countdown(d: Date): { big: string; label: string } | "done" {
    const diff = d.getTime() - Date.now();
    if (diff <= 0) return "done";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days >= 1) {
      return { big: `${days}`, label: `gün ${hours} saat kaldı` };
    }
    if (hours >= 1) {
      return { big: `${hours}`, label: `saat ${mins} dk kaldı` };
    }
    return { big: `${mins}`, label: "dakika kaldı" };
  }

  async function handleSave() {
    if (!title.trim() || !dateStr) {
      toast({ title: "Başlık ve tarih gerekli", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const meetingAt = new Date(`${dateStr}T${timeStr || "19:00"}:00`);
      if (isNaN(meetingAt.getTime())) throw new Error("Geçersiz tarih");
      await api("/api/meeting", {
        method: "PUT",
        body: JSON.stringify({
          title: title.trim(),
          meetingAt: meetingAt.toISOString(),
          note: note.trim() || null,
        }),
      });
      await refreshMeeting();
      setEditing(false);
      toast({ title: "Buluşma planı kaydedildi!" });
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

  async function handleClear() {
    setClearing(true);
    try {
      await api("/api/meeting", { method: "DELETE" });
      await refreshMeeting();
      setEditing(false);
      toast({ title: "Buluşma planı kaldırıldı" });
    } catch {
      toast({ title: "Kaldırılamadı", variant: "destructive" });
    } finally {
      setClearing(false);
    }
  }

  const remaining = meeting ? countdown(new Date(meeting.meetingAt)) : null;

  return (
    <Card className="border-primary/20">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Crosshair className="h-5 w-5 text-primary" />
            Buluşma Sayacı
          </h2>
          {meeting && !editing && (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" />
              Düzenle
            </Button>
          )}
        </div>

        {!editing && meeting && remaining ? (
          remaining === "done" ? (
            <div className="rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 text-white p-5 text-center">
              <p className="text-3xl" aria-hidden="true"><Art name="kutlama" /></p>
              <p className="mt-1 font-display text-xl font-bold">Buluşma günü geldi!</p>
              <p className="text-sm text-rose-100 mt-0.5">{meeting.title}</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
              <div>
                <span className="font-display text-5xl font-bold leading-none">{remaining.big}</span>{" "}
                <span className="text-muted-foreground font-medium">{remaining.label.split(" ")[0]}</span>
                <p className="text-xs text-muted-foreground mt-1.5">{remaining.label.replace(/^[^ ]+ /, "")}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="font-semibold">{meeting.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(meeting.meetingAt).toLocaleString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          )
        ) : !editing && !meeting ? (
          <div className="text-sm text-muted-foreground">
            Sıradaki buluşmanızı planlayın; geri sayım ikinize de görünsün.
            <Button size="sm" variant="outline" className="mt-3 block sm:inline-flex" onClick={() => setEditing(true)}>
              Buluşma Planla
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="meeting-title" className="text-xs font-medium text-muted-foreground">
                  Ne yapacaksınız?
                </label>
                <input
                  id="meeting-title"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Örn. Akşam yemeği"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="meeting-date" className="text-xs font-medium text-muted-foreground">
                    Tarih
                  </label>
                  <input
                    id="meeting-date"
                    type="date"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="meeting-time" className="text-xs font-medium text-muted-foreground">
                    Saat
                  </label>
                  <input
                    id="meeting-time"
                    type="time"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <input
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Not (opsiyonel): nerede, ne getirecek siniz..."
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Kaydet
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  if (!meeting) {
                    setTitle("");
                    setDateStr("");
                    setNote("");
                  }
                }}
              >
                Vazgeç
              </Button>
              {meeting && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={handleClear}
                  disabled={clearing}
                >
                  <Trash2 className="h-4 w-4" />
                  Planı Kaldır
                </Button>
              )}
            </div>
            {meeting && (
              <p className="text-[11px] text-muted-foreground">
                {partnerName()} de bu planı ve geri sayımı görüyor.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
