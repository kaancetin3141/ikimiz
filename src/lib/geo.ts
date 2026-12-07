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
