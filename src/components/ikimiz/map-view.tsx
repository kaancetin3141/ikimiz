"use client";

import { artSvg, type ArtName } from "@/lib/art/art";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  art: ArtName;
  color: string; // pin rengi (tailwind sınıfı değil, CSS rengi)
  popup: string;
}

interface MapViewProps {
  points: MapPoint[];
  pickMode?: boolean;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}

// Türkiye merkezli başlangıç görünümü
const INITIAL_CENTER: [number, number] = [39.2, 35.2];
const INITIAL_ZOOM = 6;

export function MapView({ points, pickMode = false, onPick, className }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Map<string, Marker>>(new Map());
  const pickMarkerRef = useRef<Marker | null>(null);
  const pickModeRef = useRef(pickMode);
  const onPickRef = useRef(onPick);
  const fittedOnceRef = useRef(false);

  // Ref'leri güncel tut (efektleri yeniden tetiklemeden)
  pickModeRef.current = pickMode;
  onPickRef.current = onPick;

  // Haritayı bir kez kur
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: INITIAL_CENTER,
        zoom: INITIAL_ZOOM,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları',
      }).addTo(map);

      // Tıklayarak konum seçme modu
      map.on("click", (e: L.LeafletMouseEvent) => {
        if (!pickModeRef.current || !onPickRef.current) return;
        const { lat, lng } = e.latlng;
        // Geçici seçim pini
        if (pickMarkerRef.current) {
          pickMarkerRef.current.setLatLng(e.latlng);
        } else {
          const icon = L.divIcon({
            className: "",
            html: `<div style="filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.35)); font-size: 26px; line-height: 34px;">${artSvg("pin", 32)}</div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 32],
          });
          pickMarkerRef.current = L.marker(e.latlng, { icon, keyboard: false }).addTo(map);
        }
        onPickRef.current(lat, lng);
      });

      mapRef.current = map;
      // Başlangıç boyutlandırma
      setTimeout(() => map.invalidateSize(), 60);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersRef.current.clear();
      pickMarkerRef.current = null;
      fittedOnceRef.current = false;
    };
  }, []);

  // Pin değişince işaretçileri güncelle
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      const map = mapRef.current;
      if (cancelled || !map) return;

      const wanted = new Set(points.map((p) => p.id));

      // Kalkan pinleri temizle
      for (const [id, marker] of markersRef.current) {
        if (!wanted.has(id)) {
          marker.remove();
          markersRef.current.delete(id);
        }
      }

      // Yeni/güncel pinleri yerleştir
      for (const p of points) {
        const html = `
          <div style="position: relative; display:flex; align-items:center; justify-content:center;">
            <div style="position:absolute; width:38px; height:38px; border-radius:9999px; background:${p.color}; opacity:0.28; box-shadow:0 0 0 6px ${p.color}22;"></div>
            <div style="position:relative; font-size:24px; line-height:1;">${artSvg(p.art, 26)}</div>
          </div>`;
        const icon = L.divIcon({ className: "", html, iconSize: [44, 44], iconAnchor: [22, 22] });
        const existing = markersRef.current.get(p.id);
        if (existing) {
          existing.setLatLng([p.lat, p.lng]);
          existing.setIcon(icon);
          existing.getPopup()?.setContent(p.popup);
        } else {
          const marker = L.marker([p.lat, p.lng], { icon, title: p.label }).addTo(map);
          marker.bindPopup(p.popup);
          markersRef.current.set(p.id, marker);
        }
      }

      // Pinlere uyan görünüme geç (yalnızca ilk veri gelişinde)
      const withCoords = points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
      if (withCoords.length > 0 && !fittedOnceRef.current) {
        fittedOnceRef.current = true;
        if (withCoords.length === 1) {
          map.setView([withCoords[0].lat, withCoords[0].lng], 13);
        } else {
          map.fitBounds(
            L.latLngBounds(withCoords.map((p) => [p.lat, p.lng] as [number, number])),
            { padding: [48, 48], maxZoom: 13 }
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [points]);

  // Seçim modu kapandıysa geçici pini kaldır
  useEffect(() => {
    if (!pickMode && pickMarkerRef.current && mapRef.current) {
      pickMarkerRef.current.remove();
      pickMarkerRef.current = null;
    }
  }, [pickMode]);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="İkinizin konumlarını gösteren harita"
      className={className}
    />
  );
}
