// Coğrafi yardımcılar: mesafe (haversine) ve biçimlendirme

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Dünya yarıçapı (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistanceKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  if (km < 10) {
    return `${km.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`;
  }
  return `${Math.round(km).toLocaleString("tr-TR")} km`;
}

// Kaba yolculuk tahmini: şehir içi ~35 km/s varsayımı
export function roughTravelMinutes(km: number): number {
  return Math.max(1, Math.round((km / 35) * 60));
}

export interface Fix {
  lat: number;
  lng: number;
  accuracy: number;
  at: number; // ms
  speed: number | null; // m/s, telefon bildirmezse null
}

/** Hız (km/sa): telefon veriyorsa o, vermiyorsa son iki konumdan; güvenilmezse null. */
export function speedKmh(prev: Fix | null, cur: Fix): number | null {
  if (cur.speed != null && cur.speed >= 0) return cur.speed * 3.6;
  if (!prev) return null;
  const seconds = (cur.at - prev.at) / 1000;
  if (seconds < 3 || seconds > 120 || prev.accuracy > 50 || cur.accuracy > 50) return null;
  const km = haversineKm(prev.lat, prev.lng, cur.lat, cur.lng);
  // GPS oynaması kadar bir fark hareket sayılmaz
  if (km * 1000 <= Math.max(prev.accuracy, cur.accuracy)) return 0;
  return (km / seconds) * 3600;
}

export function speedLabel(kmh: number): string {
  return kmh < 3 ? "Duruyor" : `${Math.round(kmh)} km/sa`;
}
